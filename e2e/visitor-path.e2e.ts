import { readFile } from 'node:fs/promises';

import { expect, type Page, test } from '@playwright/test';

import { readPdf } from '../scripts/cv/utils/pdf.mjs';
import { CONTACT_EMAIL, CONTACT_EMAIL_URL } from '../src/constants/profiles.ts';
import { LANGUAGES } from '../src/i18n/constants.ts';
import { en } from '../src/i18n/en.ts';
import { fr } from '../src/i18n/fr.ts';
import type { Language, Translations } from '../src/i18n/types.ts';
import { localizePath } from '../src/i18n/utils.ts';
import { LEGAL_PAGE } from '../src/utils/pages.ts';
import { removeTranslationTags } from '../src/utils/strings.ts';
import {
  CV_FILE_NAMES,
  HOME_ROUTE,
  NOT_FOUND_ROUTE,
  NOT_FOUND_STATUS,
  VISITOR_PHONE,
} from './constants.ts';
import { waitForReactTakeover } from './loading.ts';

/** Translations of each language, to find what the visitor reads and taps. */
const TRANSLATIONS = { fr, en } satisfies Record<Language, Translations>;

/**
 * Browsers that play the path: with JavaScript off, a link stands for the burger button, and each
 * page comes from the server.
 */
const BROWSERS = [
  { name: 'with JavaScript', javaScriptEnabled: true, burgerRole: 'button' },
  { name: 'with JavaScript off', javaScriptEnabled: false, burgerRole: 'link' },
] as const;

/** Parameters of the checks of a page in a language. */
interface PageCheckParams {
  /** Page of the test. */
  page: Page;
  /** Language of the page. */
  language: Language;
}

/** Checks that the screen shows the job of the owner, and returns it as the page writes it. */
const expectJobOnScreen = async ({ page, language }: PageCheckParams) => {
  const job = page
    .getByRole('banner')
    .getByText(removeTranslationTags(TRANSLATIONS[language].identity.title), { exact: true });
  await expect(job, 'job on the screen').toBeInViewport({ ratio: 1 });
  return job.innerText();
};

/** Checks that the page has a link that a finger reaches and that writes an email to the owner. */
const expectToWriteToOwner = async (page: Page) => {
  const link = page.getByRole('main').getByRole('link', { name: CONTACT_EMAIL, exact: true });
  await expect(link).toHaveAttribute('href', CONTACT_EMAIL_URL);
  // Fails when the link is hidden or covered; a real tap would open the mail app of the machine
  await link.tap({ trial: true });
  return link;
};

/** Downloads the CV from the header, then reads it as the PDF reader of the visitor does. */
const downloadCv = async ({ page, language }: PageCheckParams) => {
  const downloadEvent = page.waitForEvent('download');
  await page
    .getByRole('banner')
    .getByRole('link', { name: TRANSLATIONS[language].cv.download, exact: true })
    .tap();
  const download = await downloadEvent;

  expect(download.suggestedFilename(), 'name of the CV').toBe(CV_FILE_NAMES[language]);
  return readPdf(await readFile(await download.path()));
};

// Each step has its own specs, at more sizes. These tests play the steps one after the other, as a
// recruiter does on a phone, so that a step that no longer leads to the next one fails
test.use({ ...VISITOR_PHONE, reducedMotion: 'reduce' });

for (const language of LANGUAGES) {
  const translations = TRANSLATIONS[language];
  const homePath = localizePath({ path: HOME_ROUTE, language });
  const legalPath = localizePath({ path: LEGAL_PAGE.path, language });

  for (const { name, javaScriptEnabled, burgerRole } of BROWSERS) {
    test.describe(`in ${language}, ${name}`, () => {
      test.use({ javaScriptEnabled });

      test('a visitor reads the job, finds the email address, opens the CV and the legal page, then comes back', async ({
        page,
      }) => {
        await page.goto(homePath);
        if (javaScriptEnabled) await waitForReactTakeover(page);

        const job = await test.step('reads the job on the first screen', async () => {
          await expect(page.locator('html')).toHaveAttribute('lang', language);
          return expectJobOnScreen({ page, language });
        });

        await test.step('finds how to write to the owner through the menu', async () => {
          await page
            .getByRole('banner')
            .getByRole(burgerRole, { name: translations.burgerMenu.open })
            .tap();
          await page
            .getByRole('navigation', { name: translations.sections.navLabel })
            .getByRole('link', { name: translations.sections.contact, exact: true })
            .tap();

          await expect(page.locator('#contact')).toBeInViewport();
          await expect(await expectToWriteToOwner(page)).toBeInViewport({ ratio: 1 });
        });

        await test.step('opens the CV, which says the same job', async () => {
          const { pages, links } = await downloadCv({ page, language });
          const [heading = ''] = pages.join('\n').split('\n');

          // The CV capitalizes the job, then adds the technologies on the same line
          expect(heading.toLowerCase(), 'first line of the CV').toContain(job.toLowerCase());
          expect(links, 'links of the CV').toContain(CONTACT_EMAIL_URL);
        });

        await test.step('reads who publishes the site and what it keeps', async () => {
          await page
            .getByRole('contentinfo')
            .getByRole('link', { name: translations.footer.legal })
            .tap();

          await expect(page).toHaveURL(legalPath);
          const legal = page.getByRole('main');
          await expect(
            legal.getByRole('heading', { level: 1, name: translations.legal.title }),
          ).toBeInViewport();
          await expect(legal.getByText(translations.legal.publisher.name)).toBeVisible();
          await expect(
            legal.getByRole('heading', { name: translations.legal.data.title }),
          ).toBeVisible();
          await expect(legal.getByText(translations.legal.data.cookies)).toBeVisible();
          await expectToWriteToOwner(page);
        });

        await test.step('comes back to the first screen', async () => {
          await page
            .getByRole('banner')
            .getByRole('link', { name: translations.identity.home, exact: true })
            .tap();

          await expect(page).toHaveURL(homePath);
          await expectJobOnScreen({ page, language });
        });
      });

      test('a wrong address leads to the email address', async ({ page }) => {
        const response = await page.goto(localizePath({ path: NOT_FOUND_ROUTE, language }));
        expect(response?.status(), 'status of the page').toBe(NOT_FOUND_STATUS);
        if (javaScriptEnabled) await waitForReactTakeover(page);

        await page
          .getByRole('main')
          .getByRole('link', { name: translations.errors.backHome })
          .tap();

        await expect(page).toHaveURL(homePath);
        await expectToWriteToOwner(page);
      });
    });
  }

  test(`in ${language}, a slow network shows the job and the email address before anything but the page arrives`, async ({
    page,
  }) => {
    // The other files never arrive, so the page never ends loading
    await page.route('**/*', async route => {
      if (route.request().resourceType() === 'document') await route.continue();
    });

    await page.goto(homePath, { waitUntil: 'commit' });

    await expectJobOnScreen({ page, language });
    await expectToWriteToOwner(page);
  });
}

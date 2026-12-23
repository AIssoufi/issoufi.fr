import { expect, type Page, test } from '@playwright/test';

import { CONTACT_EMAIL } from '../src/constants/profiles.ts';
import { LANGUAGES } from '../src/i18n/constants.ts';
import { en } from '../src/i18n/en.ts';
import { fr } from '../src/i18n/fr.ts';
import type { Language, Translations } from '../src/i18n/types.ts';
import { localizePath } from '../src/i18n/utils.ts';
import { removeTranslationTags } from '../src/utils/strings.ts';
import {
  FIRST_VIEW_SCREENS,
  HOME_ROUTE,
  LARGE_TEXT_SCALE,
  LARGE_TEXT_SCREEN,
} from './constants.ts';
import { waitForPageContent, waitForReactTakeover } from './loading.ts';
import { enlargeTexts } from './text.ts';

/** Translations of each language, to find the texts of the first screen. */
const TRANSLATIONS = { fr, en } satisfies Record<Language, Translations>;

/**
 * Part of an element that the screen shows once the page scrolled to it: all of it, but for the
 * fraction of a pixel that the scroll rounds.
 */
const SCROLLED_TO_RATIO = 0.99;

// jsdom computes no layout, so only a real browser tells what the screen shows before a scroll
for (const language of LANGUAGES) {
  const translations = TRANSLATIONS[language];

  /** Opens the home page, then waits for React, its images and its fonts, which move its texts. */
  const openHome = async (page: Page) => {
    await page.goto(localizePath({ path: HOME_ROUTE, language }));
    await waitForReactTakeover(page);
    await page.evaluate(waitForPageContent);
  };

  /** Finds the texts and the link of the first screen, in the order of the page. */
  const getFirstScreen = (page: Page) => {
    const header = page.getByRole('banner');
    return [
      {
        name: 'job title',
        element: header.getByText(removeTranslationTags(translations.identity.title), {
          exact: true,
        }),
      },
      {
        name: 'sentence on what interests him',
        element: header.getByText(translations.identity.interest, { exact: true }),
      },
      {
        name: 'link to the CV',
        element: header.getByRole('link', { name: translations.cv.download, exact: true }),
      },
    ];
  };

  for (const viewport of FIRST_VIEW_SCREENS) {
    test.describe(`in ${language}, on a ${viewport.width} × ${viewport.height} px screen`, () => {
      test.use({ viewport });

      test('the first screen shows the job, what interests him and the CV', async ({ page }) => {
        await openHome(page);

        for (const { name, element } of getFirstScreen(page)) {
          await expect(element, name).toBeInViewport({ ratio: 1 });
        }
      });
    });
  }

  test.describe(`in ${language}, with the text at 200 % on the narrowest phone`, () => {
    test.use({ viewport: LARGE_TEXT_SCREEN });

    test('nothing leaves the screen, and the CV and the email address stay within reach', async ({
      page,
    }) => {
      await openHome(page);
      await page.locator('body').evaluate(enlargeTexts, LARGE_TEXT_SCALE);

      const { scrollWidth, clientWidth } = await page.evaluate(() => {
        const { scrollWidth, clientWidth } = document.documentElement;
        return { scrollWidth, clientWidth };
      });
      expect(scrollWidth, 'page width in px, expected to match the screen width').toBe(clientWidth);
      const contact = page.getByRole('main').getByRole('link', { name: CONTACT_EMAIL });
      for (const { name, element } of [
        ...getFirstScreen(page),
        { name: 'link to write to him', element: contact },
      ]) {
        await element.scrollIntoViewIfNeeded();
        await expect(element, name).toBeInViewport({ ratio: SCROLLED_TO_RATIO });
      }
    });
  });
}

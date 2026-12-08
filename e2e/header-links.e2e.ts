import { type BrowserContext, expect, type Locator, type Page, test } from '@playwright/test';

import { GITHUB_PROFILE_URL, LINKEDIN_PROFILE_URL } from '../src/constants/profiles.ts';
import { HOME_SECTION_IDS } from '../src/constants/sections.ts';
import { LANGUAGES } from '../src/i18n/constants.ts';
import { en } from '../src/i18n/en.ts';
import { fr } from '../src/i18n/fr.ts';
import type { Language, Translations } from '../src/i18n/types.ts';
import { localizePath } from '../src/i18n/utils.ts';
import {
  CV_FILE_NAMES,
  DESKTOP_SCREEN_WIDTHS_PX,
  HOME_ROUTE,
  MAX_ALIGNMENT_OFFSET_PX,
  MOBILE_SCREEN_WIDTHS_PX,
  SCREEN_HEIGHT_PX,
  SECTION_FRAGMENT,
  STICKY_HEADER_SCREEN_HEIGHT_PX,
} from './constants.ts';
import { waitForReactTakeover } from './loading.ts';
import { getBoxBottom, getScreenBox, isBoxInside } from './utils.ts';

/** Translations of each language, to find the links of the header by their names. */
const TRANSLATIONS = { fr, en } satisfies Record<Language, Translations>;

/** Parameters of the `getSectionLink` of each language. */
interface GetSectionLinkParams {
  /** Menu of the sections, in the header. */
  menu: Locator;
  /** Id of the section that the link scrolls to. */
  id: (typeof HOME_SECTION_IDS)[number];
}

/** Value of `aria-current` on the link of the menu to the section on screen. */
const CURRENT_SECTION_VALUE = 'location';

/**
 * Profiles that the GitHub then the LinkedIn links of the header open, each found by its label,
 * which its name starts with, before the notice that it opens a new tab.
 */
const getProfiles = (translations: Translations) => [
  { label: translations.profiles.github, url: GITHUB_PROFILE_URL },
  { label: translations.profiles.linkedIn, url: LINKEDIN_PROFILE_URL },
];

/**
 * Answers the requests for the profiles with an empty page, so that the tests open them without
 * reaching GitHub or LinkedIn.
 */
const stubProfiles = (context: BrowserContext) => {
  const profileUrls: string[] = [GITHUB_PROFILE_URL, LINKEDIN_PROFILE_URL];
  return context.route(
    url => profileUrls.includes(url.href),
    route => route.fulfill({ contentType: 'text/html', body: '' }),
  );
};

/** Parameters of {@link expectToOpenInNewTab}. */
interface ExpectToOpenInNewTabParams {
  /** Page of the test. */
  page: Page;
  /** Link to the profile. */
  link: Locator;
  /** URL of the profile. */
  url: string;
  /** Opens the link, with a click or a tap. */
  open: () => Promise<void>;
}

/**
 * Checks that a link opens its profile in a new tab, which gets no access to the site that opened
 * it (`noopener`) nor its address (`noreferrer`), then closes that tab.
 */
const expectToOpenInNewTab = async ({ page, link, url, open }: ExpectToOpenInNewTabParams) => {
  await expect(link).toHaveAttribute('target', '_blank');
  const popupEvent = page.waitForEvent('popup');
  await open();
  const popup = await popupEvent;
  await popup.waitForLoadState();

  expect(popup.url(), 'address of the new tab').toBe(url);
  expect(await popup.evaluate(() => window.opener), 'site that opened the tab').toBeNull();
  expect(await popup.evaluate(() => document.referrer), 'address given to the profile').toBe('');
  await popup.close();
};

/** Parameters of {@link expectToDownloadCv}. */
interface ExpectToDownloadCvParams {
  /** Page of the test. */
  page: Page;
  /** Language of the page, whose CV the link must download. */
  language: Language;
  /** Follows the CV link, with a click or a tap. */
  open: () => Promise<void>;
}

/** Checks that following the CV link downloads the CV written in the language of the page. */
const expectToDownloadCv = async ({ page, language, open }: ExpectToDownloadCvParams) => {
  const downloadEvent = page.waitForEvent('download');
  await open();
  const download = await downloadEvent;

  expect(download.suggestedFilename(), 'name of the downloaded file').toBe(CV_FILE_NAMES[language]);
  expect(await download.failure(), 'error of the download').toBeNull();
};

// jsdom computes no layout and scrolls nowhere, so only a real browser sees the column of the
// header out of its place or its order, and only it downloads a file or opens a new tab. With
// reduced motion, a link of the menu reaches its section at once
test.use({ reducedMotion: 'reduce' });

for (const language of LANGUAGES) {
  const translations = TRANSLATIONS[language];
  const route = localizePath({ path: HOME_ROUTE, language });

  /** Menu of the sections in the header of the page. */
  const getMenu = (page: Page) =>
    page.getByRole('banner').getByRole('navigation', { name: translations.sections.navLabel });

  /** Link of the menu to a section, by the id of the section. */
  const getSectionLink = ({ menu, id }: GetSectionLinkParams) =>
    menu.getByRole('link', { name: translations.sections[id], exact: true });

  for (const width of DESKTOP_SCREEN_WIDTHS_PX) {
    test.describe(`in ${language}, on a ${width} px wide screen`, () => {
      test.use({ viewport: { width, height: SCREEN_HEIGHT_PX } });

      test('the column of the header shows the identity, the menu, then the actions, whole on the screen', async ({
        page,
      }) => {
        await page.goto(route);
        const header = page.getByRole('banner');
        const menu = getMenu(page);
        const [name, firstLink, lastLink, cvLink, ...profileLinks] = await Promise.all(
          [
            header.getByText(translations.identity.name, { exact: true }),
            getSectionLink({ menu, id: HOME_SECTION_IDS[0] }),
            getSectionLink({ menu, id: HOME_SECTION_IDS[HOME_SECTION_IDS.length - 1] }),
            header.getByRole('link', { name: translations.cv.download, exact: true }),
            ...getProfiles(translations).map(({ label }) =>
              header.getByRole('link', { name: label }),
            ),
          ].map(element => element.boundingBox()),
        );
        const screenBox = getScreenBox(page.viewportSize());

        expect(firstLink?.y, 'top of the menu, under the name').toBeGreaterThan(getBoxBottom(name));
        expect(cvLink?.y, 'top of the actions, under the menu').toBeGreaterThan(
          getBoxBottom(lastLink),
        );
        const items = [
          ['name', name],
          ['first link of the menu', firstLink],
          ['last link of the menu', lastLink],
          ['CV link', cvLink],
          ...profileLinks.map((box, index) => [`profile link ${index + 1}`, box] as const),
        ] as const;
        for (const [label, box] of items) {
          expect(
            isBoxInside({ box, container: screenBox }),
            `${label} whole on the screen: ${JSON.stringify(box)}`,
          ).toBe(true);
        }
      });

      test('the menu marks the section that each of its links scrolls to', async ({ page }) => {
        await page.goto(route);
        await waitForReactTakeover(page);
        const menu = getMenu(page);

        for (const id of HOME_SECTION_IDS) {
          const link = getSectionLink({ menu, id });
          await link.click();

          await expect(page).toHaveURL(new RegExp(`#${id}$`));
          await expect(link).toHaveAttribute('aria-current', CURRENT_SECTION_VALUE);
          await expect(menu.locator('[aria-current]')).toHaveCount(1);
        }
      });

      test('scrolling down the page marks each section in turn, in the order of the menu', async ({
        page,
      }) => {
        await page.goto(route);
        await waitForReactTakeover(page);
        const menu = getMenu(page);
        const sectionTops = await page.evaluate(
          ids => ids.map(id => document.getElementById(id)?.getBoundingClientRect().top),
          [...HOME_SECTION_IDS],
        );

        expect(sectionTops, 'tops of the sections, in the order of the menu').toEqual(
          [...sectionTops].sort((top, nextTop) => (top ?? 0) - (nextTop ?? 0)),
        );
        for (const id of HOME_SECTION_IDS) {
          // Brings the section to the top of the screen as the wheel would, with no link and no
          // fragment; the page stops at its end before the last section reaches the top
          await page.evaluate(sectionId => {
            const section = document.getElementById(sectionId);
            if (section) window.scrollTo(0, section.getBoundingClientRect().top + window.scrollY);
          }, id);

          await expect(getSectionLink({ menu, id })).toHaveAttribute(
            'aria-current',
            CURRENT_SECTION_VALUE,
          );
          await expect(menu.locator('[aria-current]')).toHaveCount(1);
        }
      });

      test(`the menu marks the section of the fragment of the URL, ${SECTION_FRAGMENT}`, async ({
        page,
      }) => {
        await page.goto(`${route}${SECTION_FRAGMENT}`);
        await waitForReactTakeover(page);
        const id = SECTION_FRAGMENT.slice(1) as (typeof HOME_SECTION_IDS)[number];

        await expect(getSectionLink({ menu: getMenu(page), id })).toHaveAttribute(
          'aria-current',
          CURRENT_SECTION_VALUE,
        );
      });

      test(`the CV link downloads the CV written in ${language}`, async ({ page }) => {
        await page.goto(route);
        const cvLink = page
          .getByRole('banner')
          .getByRole('link', { name: translations.cv.download, exact: true });

        await expectToDownloadCv({ page, language, open: () => cvLink.click() });
      });

      test('the GitHub and LinkedIn links open the profiles in a new tab', async ({
        page,
        context,
      }) => {
        await stubProfiles(context);
        await page.goto(route);

        for (const { label, url } of getProfiles(translations)) {
          const link = page.getByRole('banner').getByRole('link', { name: label });
          await expectToOpenInNewTab({ page, link, url, open: () => link.click() });
        }
      });
    });

    test.describe(`in ${language}, on a ${width} × ${STICKY_HEADER_SCREEN_HEIGHT_PX} px screen`, () => {
      test.use({ viewport: { width, height: STICKY_HEADER_SCREEN_HEIGHT_PX } });

      test('the column of the header stays on the whole height of the screen down to the footer', async ({
        page,
      }) => {
        await page.goto(route);
        const footer = page.getByRole('contentinfo');

        await footer.scrollIntoViewIfNeeded();
        await expect(footer).toBeInViewport();
        const headerBox = await page.getByRole('banner').boundingBox();

        // At the end of the page, subpixel rounding may move the header by half a pixel, as the
        // CI found once at 1280 px in English (-0.5 px): the top gets the tolerance of the bottom
        expect(
          Math.abs(headerBox?.y ?? Number.NaN),
          'distance in px from the top of the header to the top of the screen',
        ).toBeLessThanOrEqual(MAX_ALIGNMENT_OFFSET_PX);
        expect(
          Math.abs(getBoxBottom(headerBox) - STICKY_HEADER_SCREEN_HEIGHT_PX),
          'distance in px from the bottom of the header to the bottom of the screen',
        ).toBeLessThanOrEqual(MAX_ALIGNMENT_OFFSET_PX);
      });
    });
  }

  for (const width of MOBILE_SCREEN_WIDTHS_PX) {
    test.describe(`in ${language}, on a ${width} px wide touch screen`, () => {
      test.use({ viewport: { width, height: SCREEN_HEIGHT_PX }, hasTouch: true });

      test('a tap on a profile link opens it in a new tab, and a tap on the CV link downloads the CV', async ({
        page,
        context,
      }) => {
        await stubProfiles(context);
        await page.goto(route);
        const header = page.getByRole('banner');

        for (const { label, url } of getProfiles(translations)) {
          const link = header.getByRole('link', { name: label });
          await expectToOpenInNewTab({ page, link, url, open: () => link.tap() });
        }
        const cvLink = header.getByRole('link', { name: translations.cv.download, exact: true });
        await expectToDownloadCv({ page, language, open: () => cvLink.tap() });
      });

      test('a link of the open menu closes it and scrolls to its section, which the menu marks', async ({
        page,
      }) => {
        await page.goto(route);
        await waitForReactTakeover(page);
        const burger = page.getByRole('button', { name: translations.burgerMenu.open });
        const menu = getMenu(page);
        const lastId = HOME_SECTION_IDS[HOME_SECTION_IDS.length - 1];

        await burger.tap();
        await getSectionLink({ menu, id: lastId }).tap();

        await expect(page).toHaveURL(new RegExp(`#${lastId}$`));
        await expect(menu).toBeHidden();
        await expect(page.locator(`#${lastId}`)).toBeInViewport();
        await burger.tap();
        await expect(getSectionLink({ menu, id: lastId })).toHaveAttribute(
          'aria-current',
          CURRENT_SECTION_VALUE,
        );
      });
    });
  }
}

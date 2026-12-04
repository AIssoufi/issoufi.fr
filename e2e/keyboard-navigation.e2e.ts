import { expect, type Locator, type Page, test } from '@playwright/test';

import { LANGUAGE_NAMES } from '../src/App/Sidebar/LangToggle/constants.ts';
import { HOME_SECTION_IDS } from '../src/constants/sections.ts';
import { LANGUAGES } from '../src/i18n/constants.ts';
import { en } from '../src/i18n/en.ts';
import { fr } from '../src/i18n/fr.ts';
import type { Language, Translations } from '../src/i18n/types.ts';
import { localizePath } from '../src/i18n/utils.ts';
import { PAGES } from '../src/utils/pages.ts';
import {
  DESKTOP_SCREEN_WIDTHS_PX,
  HOME_ROUTE,
  MOBILE_SCREEN_WIDTHS_PX,
  PAGE_SELECTOR,
  SCREEN_HEIGHT_PX,
  SCREEN_WIDTHS_PX,
} from './constants.ts';
import { getCheckedRoutes, isBoxAfter, type ScreenBox } from './utils.ts';

/** Translations of each language, to find the skip link and the links of the header by name. */
const TRANSLATIONS = { fr, en } satisfies Record<Language, Translations>;

/**
 * Tells whether an element is drawn where it stands: the element under the center of its box is
 * the element itself or one of its children, which a clipped element never is.
 */
const isDrawnAtItsCenter = (element: Element) => {
  const { x, y, width, height } = element.getBoundingClientRect();
  const elementAtCenter = document.elementFromPoint(x + width / 2, y + height / 2);
  return element.contains(elementAtCenter);
};

/** Parameters of {@link openPage}. */
interface OpenPageParams {
  /** Page of the test. */
  page: Page;
  /** Route to open, behind the prefix of its language, e.g. `/en/`. */
  route: string;
}

/** Opens a route and waits for the heading of its page, which the not found page shows late. */
const openPage = async ({ page, route }: OpenPageParams) => {
  await page.goto(route);
  await expect(page.locator(`${PAGE_SELECTOR} h1`)).toBeAttached();
};

/** Parameters of {@link expectTabToFocus}. */
interface ExpectTabToFocusParams {
  /** Page of the test. */
  page: Page;
  /** Element that the `Tab` must focus. */
  element: Locator;
}

/** Presses `Tab`, then checks that an element has the focus. */
const expectTabToFocus = async ({ page, element }: ExpectTabToFocusParams) => {
  await page.keyboard.press('Tab');
  await expect(element).toBeFocused();
};

/** Parameters of {@link getActionLinks}. */
interface GetActionLinksParams {
  /** Header of the page, the `banner` landmark. */
  header: Locator;
  /** Translations of the language of the page. */
  translations: Translations;
}

/**
 * Links of the actions of the header, in their order: the CV, then the profiles, each named by
 * its label and the notice that it opens a new tab, then the links of the language toggle under
 * them, in the order of the languages.
 */
const getActionLinks = ({ header, translations }: GetActionLinksParams) => {
  const languageToggle = header.getByRole('group', { name: translations.langToggle.label });

  return [
    header.getByRole('link', { name: translations.cv.download, exact: true }),
    header.getByRole('link', { name: translations.profiles.github }),
    header.getByRole('link', { name: translations.profiles.linkedIn }),
    ...LANGUAGES.map(language =>
      languageToggle.getByRole('link', { name: LANGUAGE_NAMES[language] }),
    ),
  ];
};

for (const language of LANGUAGES) {
  const translations = TRANSLATIONS[language];
  const homeRoute = localizePath({ path: HOME_ROUTE, language });

  for (const width of SCREEN_WIDTHS_PX) {
    test.describe(`in ${language}, on a ${width} px wide screen`, () => {
      test.use({ viewport: { width, height: SCREEN_HEIGHT_PX } });

      for (const route of getCheckedRoutes({ pages: PAGES, language })) {
        test(`the first Tab on ${route} shows the skip link, whose Enter focuses the heading of the page`, async ({
          page,
        }) => {
          await openPage({ page, route });
          const skipLink = page.getByRole('link', { name: translations.skipLink.text });
          expect(await skipLink.evaluate(isDrawnAtItsCenter), 'skip link before the Tab').toBe(
            false,
          );

          await expectTabToFocus({ page, element: skipLink });
          expect(await skipLink.evaluate(isDrawnAtItsCenter), 'skip link once focused').toBe(true);

          await page.keyboard.press('Enter');
          await expect(page.locator(`${PAGE_SELECTOR} h1`)).toBeFocused();
          expect(new URL(page.url()).hash, 'fragment of the URL').toBe('');
          expect(await skipLink.evaluate(isDrawnAtItsCenter), 'skip link once left').toBe(false);
        });
      }
    });
  }

  for (const width of DESKTOP_SCREEN_WIDTHS_PX) {
    test.describe(`in ${language}, on a ${width} px wide screen`, () => {
      test.use({ viewport: { width, height: SCREEN_HEIGHT_PX } });

      test('Tab goes down the column of the header, then reaches the content', async ({ page }) => {
        await openPage({ page, route: homeRoute });
        const header = page.getByRole('banner');
        const sectionLinks = HOME_SECTION_IDS.map(id =>
          header.getByRole('link', { name: translations.sections[id], exact: true }),
        );

        await expectTabToFocus({
          page,
          element: page.getByRole('link', { name: translations.skipLink.text }),
        });
        // The menu, then the actions and the language toggle at the bottom of the column, in the
        // order of reading: the buttons of the actions share rows, and so do the languages
        let previousBox: ScreenBox | null = null;
        for (const element of [...sectionLinks, ...getActionLinks({ header, translations })]) {
          await expectTabToFocus({ page, element });
          const box = await element.boundingBox();
          if (previousBox) {
            expect(
              isBoxAfter({ box, reference: previousBox }),
              `box of the link, after the previous one: ${JSON.stringify({ box, previousBox })}`,
            ).toBe(true);
          }
          previousBox = box;
        }

        await page.keyboard.press('Tab');
        await expect(page.locator(`${PAGE_SELECTOR} :focus`)).toBeAttached();
      });
    });
  }

  for (const width of MOBILE_SCREEN_WIDTHS_PX) {
    test.describe(`in ${language}, on a ${width} px wide screen`, () => {
      test.use({ viewport: { width, height: SCREEN_HEIGHT_PX } });

      test('Tab reaches the burger button, skips the closed menu, then reaches the actions, the languages and the content', async ({
        page,
      }) => {
        await openPage({ page, route: homeRoute });
        const header = page.getByRole('banner');

        await expectTabToFocus({
          page,
          element: page.getByRole('link', { name: translations.skipLink.text }),
        });
        await expectTabToFocus({
          page,
          element: header.getByRole('button', { name: translations.burgerMenu.open }),
        });
        for (const element of getActionLinks({ header, translations })) {
          await expectTabToFocus({ page, element });
        }

        await page.keyboard.press('Tab');
        await expect(page.locator(`${PAGE_SELECTOR} :focus`)).toBeAttached();
      });
    });
  }
}

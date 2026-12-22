import { expect, type Locator, type Page, test } from '@playwright/test';

import { LANGUAGE_NAMES } from '../src/App/Sidebar/LangToggle/constants.ts';
import { CLOSED_MENU_FRAGMENT } from '../src/App/Sidebar/BurgerMenu/constants.ts';
import { MOBILE_MENU_ID } from '../src/App/Sidebar/constants.ts';
import { HOME_SECTION_IDS } from '../src/constants/sections.ts';
import { DEFAULT_LANGUAGE, LANGUAGES } from '../src/i18n/constants.ts';
import { en } from '../src/i18n/en.ts';
import { fr } from '../src/i18n/fr.ts';
import type { Language, Translations } from '../src/i18n/types.ts';
import { localizePath } from '../src/i18n/utils.ts';
import { getPage, HOME_PAGE, NOT_FOUND_PATH, PAGES } from '../src/utils/pages.ts';
import {
  HOME_ROUTE,
  MENU_OPENING_SCROLL_Y_PX,
  NO_SCRIPT_SCREENS,
  PAGE_HEADINGS,
} from './constants.ts';
import { gotoRoute } from './navigation.ts';
import { getPageScrollY } from './scroll.ts';

/** Translations of each language, to find the links of the header by their names. */
const TRANSLATIONS = { fr, en } satisfies Record<Language, Translations>;

/** Where a link of the page leads to, how to find that link, and how to tell it got there. */
interface Destination {
  /** Name of the link, which names the step of the test. */
  name: string;
  /** Finds the link in the page of the test. */
  getLink: (page: Page) => Locator;
  /** Path of the URL that the link leads to. */
  path: string;
  /** Fragment of that URL, `''` for none. */
  hash: string;
  /**
   * Whether the link sits in the menu of the sections, which hides behind the burger button on
   * phones, rather than outside it in the header, as the language toggle, which the open menu would
   * cover.
   */
  isInMenu: boolean;
  /** Checks that the page shows what the link leads to. */
  expectReached: (page: Page) => Promise<void>;
}

/** Parameters of {@link getDestinations}. */
interface GetDestinationsParams {
  /** Language of the page. */
  language: Language;
  /** Path of the page in the default language, that of a page of `PAGES` or `NOT_FOUND_PATH`. */
  path: string;
}

/**
 * Lists what a page leads to: each section of the home page, through the menu of the header, in
 * the language of the page, then the same page in the other language, through the toggle of the
 * header. The not found page, which the build renders once for every path of no page, has the same
 * menu, and its toggle leads to the home page.
 */
const getDestinations = ({ language, path }: GetDestinationsParams): Destination[] => {
  const translations = TRANSLATIONS[language];
  const otherLanguage = LANGUAGES.find(other => other !== language) ?? DEFAULT_LANGUAGE;
  const togglePage = getPage(path) ?? HOME_PAGE;
  const homePath = localizePath({ path: HOME_ROUTE, language });
  const sections = HOME_SECTION_IDS.map(id => {
    const name = translations.sections[id];
    return {
      name,
      getLink: (page: Page) =>
        page
          .getByRole('navigation', { name: translations.sections.navLabel })
          .getByRole('link', { name, exact: true }),
      path: homePath,
      hash: `#${id}`,
      isInMenu: true,
      expectReached: (page: Page) => expect(page.locator(`#${id}`)).toBeInViewport(),
    };
  });
  return [
    ...sections,
    {
      name: LANGUAGE_NAMES[otherLanguage],
      getLink: (page: Page) =>
        page
          .getByRole('group', { name: translations.langToggle.label })
          .getByRole('link', { name: LANGUAGE_NAMES[otherLanguage] }),
      path: localizePath({ path: togglePage.path, language: otherLanguage }),
      hash: '',
      isInMenu: false,
      expectReached: (page: Page) =>
        expect(page.getByRole('heading', { level: 1 })).toContainText(
          PAGE_HEADINGS[togglePage.folder](TRANSLATIONS[otherLanguage]),
        ),
    },
  ];
};

/** Parameters of {@link openMenu}. */
interface OpenMenuParams {
  /** Page of the test, opened on a route of the mobile layout. */
  page: Page;
  /** Texts of the language of the page. */
  translations: Translations;
}

/**
 * Opens the mobile menu with the link that stands for the burger button without JavaScript.
 *
 * @returns The navigation of the menu.
 */
const openMenu = async ({ page, translations }: OpenMenuParams): Promise<Locator> => {
  await page.getByRole('link', { name: translations.burgerMenu.open }).click();
  const navigation = page.getByRole('navigation', { name: translations.sections.navLabel });
  await expect(navigation).toBeVisible();
  return navigation;
};

// A visitor who turned JavaScript off, or whose browser failed to load the scripts, gets the pages
// that the build rendered, with no router and no burger button that works
test.use({ javaScriptEnabled: false });

for (const { width, height, isMobileLayout } of NO_SCRIPT_SCREENS) {
  test.describe(`with JavaScript off, on a ${width} px wide screen`, () => {
    test.use({ viewport: { width, height } });

    for (const language of LANGUAGES) {
      const translations = TRANSLATIONS[language];
      // The not found page at the path of its file: vite preview serves it there only
      const paths = [...PAGES, { path: NOT_FOUND_PATH }].map(({ path }) => path);

      for (const path of paths) {
        const route = localizePath({ path, language });

        test(`${route} leads to every section of the home page and to the other language`, async ({
          page,
        }) => {
          for (const destination of getDestinations({ language, path })) {
            await test.step(destination.name, async () => {
              await gotoRoute({ page, route });
              if (isMobileLayout && destination.isInMenu) await openMenu({ page, translations });

              // A click fails when the link is hidden or covered
              await destination.getLink(page).click();

              await page.waitForURL(
                url => url.pathname === destination.path && url.hash === destination.hash,
              );
              await destination.expectReached(page);
            });
          }
        });
      }
    }

    if (isMobileLayout) {
      test('the cross closes the menu that the burger opened, and leaves the page where it was', async ({
        page,
      }) => {
        await gotoRoute({ page, route: HOME_ROUTE });
        // Playwright turns no mouse wheel in mobile WebKit, so the test scrolls the page itself
        await page.evaluate(top => window.scrollTo(0, top), MENU_OPENING_SCROLL_Y_PX);
        await expect.poll(() => page.evaluate(getPageScrollY)).toBe(MENU_OPENING_SCROLL_Y_PX);
        const openLink = page.getByRole('link', { name: fr.burgerMenu.open });
        const closeLink = page.getByRole('link', { name: fr.burgerMenu.close });
        await expect(closeLink).toBeHidden();

        const navigation = await openMenu({ page, translations: fr });
        await expect(page).toHaveURL(new RegExp(`#${MOBILE_MENU_ID}$`));
        await expect(openLink).toBeHidden();
        await closeLink.click();

        await expect(navigation).toBeHidden();
        await expect(page).toHaveURL(new RegExp(`${CLOSED_MENU_FRAGMENT}$`));
        await expect(openLink).toBeVisible();
        expect(await page.evaluate(getPageScrollY)).toBe(MENU_OPENING_SCROLL_Y_PX);
      });
    } else {
      test('shows no link of the burger, whose menu is part of the column of the header', async ({
        page,
      }) => {
        await gotoRoute({ page, route: HOME_ROUTE });

        await expect(page.getByRole('navigation', { name: fr.sections.navLabel })).toBeVisible();
        await expect(page.getByRole('link', { name: fr.burgerMenu.open })).toBeHidden();
        await expect(page.getByRole('link', { name: fr.burgerMenu.close })).toBeHidden();
      });
    }
  });
}

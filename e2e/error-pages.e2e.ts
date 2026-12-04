import { expect, type Page, test } from '@playwright/test';

import { STALE_CHUNK_RELOAD_STORAGE_KEY } from '../src/App/constants.ts';
import { LANGUAGES } from '../src/i18n/constants.ts';
import { en } from '../src/i18n/en.ts';
import { fr } from '../src/i18n/fr.ts';
import type { Language, Translations } from '../src/i18n/types.ts';
import { localizePath } from '../src/i18n/utils.ts';
import {
  CAPITALIZED_ROUTES,
  ERROR_MESSAGE_SELECTOR,
  ERROR_PAGE_SCREENS,
  MAX_ERROR_MESSAGE_CENTER_OFFSET_RATIO,
  NO_INDEX_ROBOTS,
  NOT_FOUND_CHUNK_PATTERN,
  NOT_FOUND_ROUTE,
  NOT_FOUND_STATUS,
  PAGE_SELECTOR,
  ROBOTS_META_SELECTOR,
} from './constants.ts';
import { waitForPageContent } from './loading.ts';
import { getBoxCenterDistanceY } from './utils.ts';

/** Translations of each language, to find each error page by its title. */
const TRANSLATIONS = { fr, en };

/** Parameters of the `open` function of an {@link ErrorPage}. */
interface OpenParams {
  /** Page of the browser to open it in. */
  page: Page;
  /** Language to open it in, one of `LANGUAGES`. */
  language: Language;
}

/** Error page of the site, with the way to make the app show it. */
interface ErrorPage {
  /** Name of the page in the test titles. */
  name: string;
  /** Title of the page, its `h1`, in the given translations. */
  getTitle: (translations: Translations) => string;
  /** Opens a URL at which the app shows the page. */
  open: (params: OpenParams) => Promise<void>;
}

/** Error pages that `StatusPage` renders and a visitor can meet. */
const ERROR_PAGES: ErrorPage[] = [
  {
    name: 'the not found page',
    getTitle: translations => translations.errors.notFound.title,
    open: async ({ page, language }) => {
      await page.goto(localizePath({ path: NOT_FOUND_ROUTE, language }));
    },
  },
  {
    name: 'the unexpected error',
    getTitle: translations => translations.errors.unexpected.title,
    open: async ({ page, language }) => {
      // A reload for a missing chunk counts as just done, so the page shows its error instead
      await page.addInitScript(storageKey => {
        window.sessionStorage.setItem(storageKey, String(Date.now()));
      }, STALE_CHUNK_RELOAD_STORAGE_KEY);
      await page.route(NOT_FOUND_CHUNK_PATTERN, route => route.abort());
      await page.goto(localizePath({ path: NOT_FOUND_ROUTE, language }));
    },
  },
];

// jsdom computes no layout, so only a real browser tells where the message sits
for (const language of LANGUAGES) {
  for (const screen of ERROR_PAGE_SCREENS) {
    test.describe(`in ${language}, on a ${screen.width} × ${screen.height} px screen`, () => {
      test.use({ viewport: screen });

      for (const { name, getTitle, open } of ERROR_PAGES) {
        test(`${name} centers its message in the height of the page`, async ({ page }) => {
          await open({ page, language });
          await expect(page.locator('html')).toHaveAttribute('lang', language);
          await expect(
            page.getByRole('heading', { level: 1, name: getTitle(TRANSLATIONS[language]) }),
          ).toBeVisible();
          // The web fonts that replace the fallback font change the height of the message
          await page.evaluate(waitForPageContent);
          await page.evaluate(async () => {
            await document.fonts.ready;
          });

          const mainBox = await page.locator(PAGE_SELECTOR).boundingBox();
          const messageBox = await page.locator(ERROR_MESSAGE_SELECTOR).boundingBox();
          const maxOffset = (mainBox?.height ?? Number.NaN) * MAX_ERROR_MESSAGE_CENTER_OFFSET_RATIO;
          expect(
            getBoxCenterDistanceY({ box: messageBox, referenceBox: mainBox }),
            'distance in px between the centers of the message and of the page',
          ).toBeLessThanOrEqual(maxOffset);
        });
      }
    });
  }
}

// The preview serves the not found page of each language as Cloudflare Pages does
for (const language of LANGUAGES) {
  test(`the not found page answers with the status 404 and noindex, in ${language}`, async ({
    page,
  }) => {
    const translations = TRANSLATIONS[language];

    const response = await page.goto(localizePath({ path: NOT_FOUND_ROUTE, language }));

    expect(response?.status(), 'status of the page').toBe(NOT_FOUND_STATUS);
    await expect(page.locator(ROBOTS_META_SELECTOR)).toHaveAttribute('content', NO_INDEX_ROBOTS);
    await expect(page).toHaveTitle(translations.meta.notFound.title);
    await expect(page.locator('html')).toHaveAttribute('lang', language);
  });
}

// The server answers these paths with the not found page, so the app must not show the page
// that it would match without case, under the title of the not found page
for (const { path: route, language } of CAPITALIZED_ROUTES) {
  test(`the not found page shows at ${route}, in ${language}`, async ({ page }) => {
    const translations = TRANSLATIONS[language];

    const response = await page.goto(route);

    expect(response?.status(), 'status of the page').toBe(NOT_FOUND_STATUS);
    await expect(page.locator(ROBOTS_META_SELECTOR)).toHaveAttribute('content', NO_INDEX_ROBOTS);
    await expect(
      page.getByRole('heading', { level: 1, name: translations.errors.notFound.title }),
    ).toBeVisible();
    await expect(page).toHaveTitle(translations.meta.notFound.title);
    await expect(page.locator('html')).toHaveAttribute('lang', language);
    await expect(page.locator(PAGE_SELECTOR)).toContainText(route);
  });
}

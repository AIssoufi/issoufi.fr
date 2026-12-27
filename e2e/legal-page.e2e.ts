import { expect, type Locator, type Page, test } from '@playwright/test';

import { STALE_CHUNK_RELOAD_STORAGE_KEY } from '../src/App/constants.ts';
import { LANGUAGE_NAMES } from '../src/App/Sidebar/LangToggle/constants.ts';
import { LANGUAGE_STORAGE_KEY, LANGUAGES } from '../src/i18n/constants.ts';
import { en } from '../src/i18n/en.ts';
import { fr } from '../src/i18n/fr.ts';
import { localizePath } from '../src/i18n/utils.ts';
import { LEGAL_PAGE, PAGES } from '../src/utils/pages.ts';
import { HOME_ROUTE, LEGAL_PAGE_SCREENS, NOT_FOUND_ROUTE } from './constants.ts';
import { waitForReactTakeover } from './loading.ts';
import { getSettledPageScrollY, STILL_FRAME_COUNT } from './scroll.ts';

/** Texts of each language, to find the links by their names. */
const TRANSLATIONS = { fr, en };

/**
 * Ways to follow a link. `press` gives it the focus first, which starts a smooth scroll to it, then
 * presses the key before that scroll ends, as `Shift+Tab` then `Enter` pressed at once do from the
 * top of a page.
 */
const LINK_ACTIVATIONS = [
  { means: 'with the keyboard', follow: (link: Locator) => link.press('Enter') },
  { means: 'with a click', follow: (link: Locator) => link.click() },
];

/** How far from its former place the Back button may leave a page: the rounding of a position. */
const BACK_TOLERANCE_PX = 1;

/** Waits for the page to stop scrolling, then gives its scroll position. */
const readSettledScrollY = (page: Page) => page.evaluate(getSettledPageScrollY, STILL_FRAME_COUNT);

/** Lists the names of the entries that the page keeps in the storages of the browser. */
const getStoredKeys = (page: Page) =>
  page.evaluate(() => [...Object.keys(localStorage), ...Object.keys(sessionStorage)]);

for (const screen of LEGAL_PAGE_SCREENS) {
  test.describe(`on a ${screen.width} px wide screen`, () => {
    test.use({ viewport: screen });

    for (const language of LANGUAGES) {
      const translations = TRANSLATIONS[language];
      const homePath = localizePath({ path: HOME_ROUTE, language });
      const legalPath = localizePath({ path: LEGAL_PAGE.path, language });

      for (const { path } of [...PAGES, { path: NOT_FOUND_ROUTE }]) {
        const route = localizePath({ path, language });

        for (const { means, follow } of LINK_ACTIVATIONS) {
          test(`the footer of ${route} leads to the legal page ${means}, from its top`, async ({
            page,
          }) => {
            await page.goto(route);
            await waitForReactTakeover(page);

            await follow(
              page.getByRole('contentinfo').getByRole('link', { name: translations.footer.legal }),
            );

            await expect(page).toHaveURL(legalPath);
            await expect(
              page.getByRole('heading', { level: 1, name: translations.legal.title }),
            ).toBeFocused();
            expect(await readSettledScrollY(page), 'scroll position of the legal page').toBe(0);
          });
        }
      }

      test(`the Back button leads from the legal page to the footer of ${homePath}`, async ({
        page,
      }) => {
        await page.goto(homePath);
        await waitForReactTakeover(page);
        const link = page
          .getByRole('contentinfo')
          .getByRole('link', { name: translations.footer.legal });
        await link.focus();
        const leftAt = await readSettledScrollY(page);
        expect(leftAt, 'scroll position of the footer').toBeGreaterThan(0);

        await link.press('Enter');
        await expect(
          page.getByRole('heading', { level: 1, name: translations.legal.title }),
        ).toBeFocused();
        await page.goBack();

        await expect(page).toHaveURL(homePath);
        const backAt = await readSettledScrollY(page);
        expect(Math.abs(backAt - leftAt), 'distance to the former place').toBeLessThanOrEqual(
          BACK_TOLERANCE_PX,
        );
      });

      test(`the logo of ${legalPath} leads back to the home page`, async ({ page }) => {
        await page.goto(legalPath);
        await waitForReactTakeover(page);

        await page
          .getByRole('banner')
          .getByRole('link', { name: translations.identity.home, exact: true })
          .click();

        await expect(page).toHaveURL(homePath);
        await expect(
          page.getByRole('heading', { level: 1, name: translations.home.heading }),
        ).toBeFocused();
      });
    }

    test('the language toggle keeps the visitor on the legal page', async ({ page }) => {
      await page.goto(LEGAL_PAGE.path);
      await waitForReactTakeover(page);

      await page.getByRole('link', { name: LANGUAGE_NAMES.en }).click();

      await expect(page).toHaveURL(localizePath({ path: LEGAL_PAGE.path, language: 'en' }));
      await expect(page.getByRole('heading', { level: 1, name: en.legal.title })).toBeVisible();
    });
  });
}

// What the legal page says that the browser keeps: a new entry or a cookie must be added to it
test('the site keeps the language chosen alone, and no cookie', async ({ page, context }) => {
  await page.goto(HOME_ROUTE);
  await waitForReactTakeover(page);
  expect(await getStoredKeys(page)).toEqual([]);

  await page.getByRole('link', { name: LANGUAGE_NAMES.en }).click();
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  await page.getByRole('link', { name: en.footer.legal }).click();
  await expect(page.getByRole('heading', { level: 1, name: en.legal.title })).toBeVisible();

  expect(await getStoredKeys(page)).toEqual([LANGUAGE_STORAGE_KEY]);
  expect(await context.cookies()).toEqual([]);
});

test('a page that reloads for a missing chunk keeps the time of the reload alone', async ({
  page,
  context,
}) => {
  await page.route('**/assets/Legal-*.js', route => route.abort());
  await page.goto(HOME_ROUTE);
  await waitForReactTakeover(page);

  // The storages cannot be read while the page reloads
  const reload = page.waitForEvent('load');
  await page.getByRole('link', { name: fr.footer.legal }).click();
  await reload;

  expect(await getStoredKeys(page)).toEqual([STALE_CHUNK_RELOAD_STORAGE_KEY]);
  expect(await context.cookies()).toEqual([]);
});

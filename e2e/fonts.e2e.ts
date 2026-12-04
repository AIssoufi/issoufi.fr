import { expect, test } from '@playwright/test';

import { LANGUAGES } from '../src/i18n/constants.ts';
import { PAGES } from '../src/utils/pages.ts';
import { PAGE_SELECTOR } from './constants.ts';
import { getCheckedRoutes } from './utils.ts';

/**
 * Font stack of the running text of the site as the browser writes it, Inter first
 * (`fontFamilies.inter`, `src/theme/tokens.ts`).
 */
const SITE_FONT_PATTERN = /^Inter,/;

/**
 * Reads the font stack that an element draws its text in. Runs in the browser, passed to
 * `locator.evaluate`, so it uses nothing from outside its own body.
 */
const readFontFamily = (element: Element) => getComputedStyle(element).fontFamily;

// jsdom has no style of its own for the controls: only a real browser tells the font that it
// gives a button
for (const language of LANGUAGES) {
  test.describe(`in ${language}`, () => {
    for (const route of getCheckedRoutes({ pages: PAGES, language })) {
      test(`${route} draws the text of every button in the font of the site`, async ({ page }) => {
        await page.goto(route);
        await expect(page.locator('html')).toHaveAttribute('lang', language);
        // The not found page shows its content once its chunk is loaded
        await expect(page.locator(PAGE_SELECTOR)).toBeVisible();

        const siteFont = await page.locator('body').evaluate(readFontFamily);
        const textButtons = page.locator('button').filter({ hasText: /\S/ });

        expect(siteFont).toMatch(SITE_FONT_PATTERN);
        for (const button of await textButtons.all()) {
          await expect(button).toHaveCSS('font-family', siteFont);
        }
      });
    }
  });
}

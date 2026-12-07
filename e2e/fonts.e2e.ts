import { expect, test } from '@playwright/test';

import { LANGUAGES } from '../src/i18n/constants.ts';
import { PAGES } from '../src/utils/pages.ts';
import { PAGE_SELECTOR } from './constants.ts';
import { waitForReactTakeover } from './loading.ts';
import { getCheckedRoutes } from './utils.ts';

/**
 * Font stack of the running text of the site as the browser writes it, Inter first
 * (`fontFamilies.inter`, `src/theme/tokens.ts`).
 */
const SITE_FONT_PATTERN = /^Inter,/;

/**
 * Font stack of the small labels in the mono font of the site as the browser writes it, JetBrains
 * Mono first (`fontFamilies.jetbrainsMono`), which a button may take, as the one that copies the
 * email address.
 */
const MONO_FONT_PATTERN = /^"JetBrains Mono",/;

/**
 * Reads the font stack that an element draws its text in. Runs in the browser, passed to
 * `locator.evaluate`, so it uses nothing from outside its own body.
 */
const readFontFamily = (element: Element) => getComputedStyle(element).fontFamily;

/** The contact section of the home page, whose copy button shows once React took the page over. */
const CONTACT_SECTION_SELECTOR = '#contact';

// jsdom has no style of its own for the controls: only a real browser tells the font that it
// gives a button
for (const language of LANGUAGES) {
  test.describe(`in ${language}`, () => {
    for (const route of getCheckedRoutes({ pages: PAGES, language })) {
      test(`${route} draws the text of every button in a font of the site`, async ({ page }) => {
        await page.goto(route);
        await expect(page.locator('html')).toHaveAttribute('lang', language);
        // The not found page shows its content once its chunk is loaded
        await expect(page.locator(PAGE_SELECTOR)).toBeVisible();
        // The buttons that only the browser shows, as the one that copies the email address
        await waitForReactTakeover(page);
        const contactSection = page.locator(CONTACT_SECTION_SELECTOR);
        if ((await contactSection.count()) > 0) {
          await expect(contactSection.getByRole('button')).toBeVisible();
        }

        const siteFont = await page.locator('body').evaluate(readFontFamily);
        const textButtons = page.locator('button').filter({ hasText: /\S/ });

        expect(siteFont).toMatch(SITE_FONT_PATTERN);
        for (const button of await textButtons.all()) {
          const buttonFont = await button.evaluate(readFontFamily);
          const isFontOfSite = buttonFont === siteFont || MONO_FONT_PATTERN.test(buttonFont);
          expect(
            isFontOfSite,
            `font of the button ${await button.textContent()}: ${buttonFont}`,
          ).toBe(true);
        }
      });
    }
  });
}

import { expect, type Locator, test } from '@playwright/test';

import { CONTACT_EMAIL } from '../src/constants/profiles.ts';
import { LANGUAGES } from '../src/i18n/constants.ts';
import { en } from '../src/i18n/en.ts';
import { fr } from '../src/i18n/fr.ts';
import type { Language, Translations } from '../src/i18n/types.ts';
import { localizePath } from '../src/i18n/utils.ts';
import { COPIED_FEEDBACK_MS } from '../src/pages/Home/Contact/CopyEmailButton/constants.ts';
import { HOME_ROUTE } from './constants.ts';
import { waitForReactTakeover } from './loading.ts';

/** Translations of each language, to check the name of the copy button. */
const TRANSLATIONS = { fr, en } satisfies Record<Language, Translations>;

/** The contact section, which holds the copy button: its name changes once it copied. */
const CONTACT_SECTION_SELECTOR = '#contact';

/** Colors of the text and of the border of an element, as the browser computes them. */
const getColors = (element: Locator) =>
  element.evaluate(node => {
    const style = getComputedStyle(node);
    return { text: style.color, border: style.borderTopColor };
  });

// jsdom has no clipboard: only a real browser tells what the button writes there. Chromium alone
// lets a page read the clipboard, to check it. With reduced motion, the colors change at once
test.use({ permissions: ['clipboard-read', 'clipboard-write'], reducedMotion: 'reduce' });

for (const language of LANGUAGES) {
  const translations = TRANSLATIONS[language];

  test(`in ${language}, the copy button copies the email address, says so in the accent, then reads as before`, async ({
    page,
  }) => {
    await page.goto(localizePath({ path: HOME_ROUTE, language }));
    await waitForReactTakeover(page);
    const button = page.locator(CONTACT_SECTION_SELECTOR).getByRole('button');
    const name = `${translations.contact.copy} ${translations.contact.emailAddress}`;
    await expect(button).toHaveAccessibleName(name);
    const restColors = await getColors(button);
    // The pointer stays on the button after the click, as a visitor's does: the colors it gets back
    // are those under the pointer. Even an instant transition ends after the next frame: each check
    // of a color waits for it
    await button.hover();
    await expect(button).not.toHaveCSS('border-top-color', restColors.border);
    const hoverColors = await getColors(button);

    await button.click();

    await expect(button).toHaveAccessibleName(translations.contact.copied);
    expect(await page.evaluate(() => navigator.clipboard.readText()), 'clipboard').toBe(
      CONTACT_EMAIL,
    );
    await expect(button, 'text color once copied').not.toHaveCSS('color', hoverColors.text);
    await expect(button, 'border color once copied').not.toHaveCSS(
      'border-top-color',
      hoverColors.border,
    );

    await expect(button).toHaveAccessibleName(name, { timeout: 2 * COPIED_FEEDBACK_MS });
    await expect(button, 'text color after the feedback').toHaveCSS('color', hoverColors.text);
    await expect(button, 'border color after the feedback').toHaveCSS(
      'border-top-color',
      hoverColors.border,
    );
  });
}

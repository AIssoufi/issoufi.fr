import { expect, test } from '@playwright/test';

import { LANGUAGE_NAMES } from '../src/App/Footer/LangToggle/constants.ts';
import { LANGUAGES } from '../src/i18n/constants.ts';
import { en } from '../src/i18n/en.ts';
import { fr } from '../src/i18n/fr.ts';
import type { Language, Translations } from '../src/i18n/types.ts';
import { localizePath } from '../src/i18n/utils.ts';
import { HOME_ROUTE, LANGUAGE_TOGGLE_SCREENS, SECTION_FRAGMENT } from './constants.ts';
import { waitForReactTakeover } from './loading.ts';

/** Translations of each language, to find the toggle by its label. */
const TRANSLATIONS = { fr, en } satisfies Record<Language, Translations>;

/** Language that the toggle switches to from a language: the other one of the site. */
const getOtherLanguage = (language: Language): Language =>
  LANGUAGES.find(other => other !== language) ?? language;

// jsdom follows no link to a new document: only a real browser tells where a tap or a click on
// the toggle of the footer leads, and in what language the page then shows
for (const { viewport, hasTouch } of LANGUAGE_TOGGLE_SCREENS) {
  const screenName = hasTouch ? 'touch screen' : 'screen';

  test.describe(`on a ${viewport.width} × ${viewport.height} px ${screenName}`, () => {
    test.use({ viewport, hasTouch, isMobile: hasTouch, reducedMotion: 'reduce' });

    for (const language of LANGUAGES) {
      const otherLanguage = getOtherLanguage(language);
      const route = `${localizePath({ path: HOME_ROUTE, language })}${SECTION_FRAGMENT}`;
      const otherRoute = `${localizePath({ path: HOME_ROUTE, language: otherLanguage })}${SECTION_FRAGMENT}`;

      test(`the toggle of the footer opens ${route} in ${otherLanguage}, at the same section`, async ({
        page,
      }) => {
        await page.goto(route);
        // The build knows no fragment: the links of the toggle keep it once React has the page
        await waitForReactTakeover(page);
        const footer = page.getByRole('contentinfo');
        const link = footer
          .getByRole('group', { name: TRANSLATIONS[language].langToggle.label })
          .getByRole('link', { name: LANGUAGE_NAMES[otherLanguage] });

        if (hasTouch) await link.tap();
        else await link.click();

        await expect(page).toHaveURL(otherRoute);
        await expect(page.locator('html')).toHaveAttribute('lang', otherLanguage);
        await expect(
          footer.getByRole('link', { name: LANGUAGE_NAMES[otherLanguage] }),
        ).toHaveAttribute('aria-current', 'true');
      });
    }
  });
}

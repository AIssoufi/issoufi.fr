import { expect, type Locator, type Page, test } from '@playwright/test';

import { LANGUAGE_NAMES } from '../src/App/Sidebar/LangToggle/constants.ts';
import { DEFAULT_LANGUAGE, LANGUAGES } from '../src/i18n/constants.ts';
import { fr } from '../src/i18n/fr.ts';
import type { Language } from '../src/i18n/types.ts';
import {
  FORCED_COLORS_SCREEN_WIDTHS_PX,
  HOME_ROUTE,
  MOBILE_SCREEN_WIDTHS_PX,
  SCREEN_HEIGHT_PX,
} from './constants.ts';
import { waitForReactTakeover } from './loading.ts';

/** Colors of an element, its text and its background, as the palette of the mode draws them. */
const getColors = (element: Locator) =>
  element.evaluate(node => {
    const { color, backgroundColor } = getComputedStyle(node);
    return { color, backgroundColor };
  });

/** A language of the site other than the default one, whose link the toggle test follows. */
const OTHER_LANGUAGE: Language =
  LANGUAGES.find(language => language !== DEFAULT_LANGUAGE) ?? DEFAULT_LANGUAGE;

// Forced colors mode, such as a contrast theme of Windows, removes the backgrounds and the shadows
// and draws the texts in the colors of its palette: a state that only a background shows vanishes.
// Each test of a state takes the same element at the same place in both states, which must look
// different. With reduced motion, a state shows at once in its final look
test.use({ forcedColors: 'active', reducedMotion: 'reduce' });

for (const width of FORCED_COLORS_SCREEN_WIDTHS_PX) {
  test.describe(`on a ${width} px wide screen, in forced colors mode`, () => {
    test.use({ viewport: { width, height: SCREEN_HEIGHT_PX } });

    const hasMobileMenu = (MOBILE_SCREEN_WIDTHS_PX as readonly number[]).includes(width);

    /** Shows the menu of the sections, behind the burger button below desktop, in French. */
    const showMenu = async (page: Page) => {
      if (hasMobileMenu) await page.getByRole('button', { name: fr.burgerMenu.open }).click();
      return page.getByRole('navigation', { name: fr.sections.navLabel });
    };

    test('the active language looks different from the other one', async ({ page }) => {
      await page.goto(HOME_ROUTE);
      const defaultLanguageLink = page.getByRole('link', {
        name: LANGUAGE_NAMES[DEFAULT_LANGUAGE],
      });
      await expect(defaultLanguageLink).toHaveAttribute('aria-current', 'true');
      const activeImage = await defaultLanguageLink.screenshot();

      await page.getByRole('link', { name: LANGUAGE_NAMES[OTHER_LANGUAGE] }).click();
      await expect(page.locator('html')).toHaveAttribute('lang', OTHER_LANGUAGE);
      await expect(defaultLanguageLink).not.toHaveAttribute('aria-current');
      // Away from the toggle, whose hover would change its look too
      await page.mouse.move(0, 0);
      const inactiveImage = await defaultLanguageLink.screenshot();

      expect(
        activeImage.equals(inactiveImage),
        'the default language link, active then inactive',
      ).toBe(false);
    });

    // The palette draws every link of the menu in one color and removes the card of the current
    // one: its border, in the color of a selection, still marks it
    test('the menu still marks the link of the section on screen', async ({ page }) => {
      await page.goto(HOME_ROUTE);
      await waitForReactTakeover(page);
      const menu = await showMenu(page);
      const aboutLink = menu.getByRole('link', { name: fr.sections.about });
      await expect(aboutLink).toHaveAttribute('aria-current', 'location');
      const currentImage = await aboutLink.screenshot();

      // The last section, far from the first: the link closes the mobile menu, opened again after
      await menu.getByRole('link', { name: fr.sections.contact }).click();
      await showMenu(page);
      await expect(aboutLink).not.toHaveAttribute('aria-current');
      // Away from the menu, whose hover would change the look of a link too
      await page.mouse.move(0, 0);
      const otherImage = await aboutLink.screenshot();

      expect(currentImage.equals(otherImage), 'the first link, current then not').toBe(false);
    });

    // The palette removes the fill of the pressed filter, and its border alone stood too little
    // apart from the borders of the others: it takes the colors of a selection
    test('the pressed project filter stands out from the others', async ({ page }) => {
      await page.goto(HOME_ROUTE);
      await waitForReactTakeover(page);
      const filters = page.getByRole('group', { name: fr.projects.filters.label });
      const pressedFilter = filters.getByRole('button', { pressed: true });
      await expect(pressedFilter).toHaveCount(1);

      const pressedColors = await getColors(pressedFilter);
      const otherColors = await getColors(filters.getByRole('button', { pressed: false }).first());

      // The palette draws the text of every button in one color: only its own stands apart
      expect(pressedColors.color, 'text color').not.toBe(otherColors.color);
      expect(pressedColors.backgroundColor, 'background color').not.toBe(
        otherColors.backgroundColor,
      );
    });
  });
}

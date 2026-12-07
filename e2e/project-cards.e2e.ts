import { expect, test } from '@playwright/test';

import {
  HOME_ROUTE,
  MAX_ALIGNMENT_OFFSET_PX,
  PROJECT_CARD_SELECTOR,
  SCREEN_HEIGHT_PX,
  TWO_COLUMN_PROJECT_SCREEN_WIDTHS_PX,
} from './constants.ts';
import { getBoxBottom } from './utils.ts';

// jsdom has no layout: only a real browser tells where the buttons of a card stand. With two
// columns, a card as tall as a longer neighbor could leave its buttons above its bottom
test.use({ reducedMotion: 'reduce' });

for (const width of TWO_COLUMN_PROJECT_SCREEN_WIDTHS_PX) {
  test.describe(`at ${width} px wide`, () => {
    test.use({ viewport: { width, height: SCREEN_HEIGHT_PX } });

    test('the buttons of every project card sit at the bottom of the card', async ({ page }) => {
      await page.goto(HOME_ROUTE);
      // The width of a text, and so the rows of the tags, waits for the fonts
      await page.evaluate(() => document.fonts.ready);
      const cards = await page.locator(PROJECT_CARD_SELECTOR).all();
      expect(cards.length, 'project cards').toBeGreaterThan(1);

      // Space between the bottom of the last button of each card and the bottom of the card, less
      // the bottom padding of its body, which is larger on the featured card
      const spacesUnderButtons = await Promise.all(
        cards.map(async card => {
          const cardBottom = getBoxBottom(await card.boundingBox());
          const lastButtonBottom = getBoxBottom(await card.getByRole('link').last().boundingBox());
          const bodyBottomPadding = await card.evaluate(element =>
            Number.parseFloat(getComputedStyle(element.lastElementChild ?? element).paddingBottom),
          );
          return cardBottom - lastButtonBottom - bodyBottomPadding;
        }),
      );

      // The border of the card, the same for all of them, whatever the length of their content
      const spread = Math.max(...spacesUnderButtons) - Math.min(...spacesUnderButtons);
      expect(spread, `spaces under the buttons: ${spacesUnderButtons.join(', ')}`).toBeLessThan(
        MAX_ALIGNMENT_OFFSET_PX,
      );
    });
  });
}

import { expect, type Page, test } from '@playwright/test';

import { fr } from '../src/i18n/fr.ts';
import experiencesData from '../src/pages/Home/Experiences/.data/experiences.json' with { type: 'json' };
import { JOB_LIST_ID, VISIBLE_JOB_COUNT } from '../src/pages/Home/Experiences/constants.ts';
import { HOME_ROUTE, NO_SCRIPT_SCREENS, SCREEN_HEIGHT_PX } from './constants.ts';
import { waitForReactTakeover } from './loading.ts';

/** Number of the jobs of the experiences section, the folded ones too. */
const JOB_COUNT = experiencesData.experiences.length;

/** Cards of the jobs that the page shows. */
const VISIBLE_CARD_SELECTOR = `#${JOB_LIST_ID} > li:visible`;

/** Name of the toggle while the earlier jobs are hidden. */
const SHOW_NAME = fr.experiences.showEarlier_other.replace(
  '{{count}}',
  String(JOB_COUNT - VISIBLE_JOB_COUNT),
);

/** Screens of the test: a phone, whose cards stack, and a laptop, beside the left column. */
const TOGGLE_SCREEN_WIDTHS_PX = [390, 1440] as const;

/** The toggle of the earlier jobs, under the cards of the experiences section. */
const getToggle = (page: Page) => page.locator('#experiences').getByRole('button');

test.use({ reducedMotion: 'reduce' });

test('the list holds more jobs than it shows, or the toggle has nothing to show', () => {
  expect(JOB_COUNT).toBeGreaterThan(VISIBLE_JOB_COUNT);
});

for (const width of TOGGLE_SCREEN_WIDTHS_PX) {
  test.describe(`on a ${width} px wide screen`, () => {
    test.use({ viewport: { width, height: SCREEN_HEIGHT_PX } });

    test('the earlier jobs wait under a toggle that shows them, then hides them', async ({
      page,
    }) => {
      await page.goto(HOME_ROUTE);
      await waitForReactTakeover(page);
      const toggle = getToggle(page);

      await expect(page.locator(VISIBLE_CARD_SELECTOR)).toHaveCount(VISIBLE_JOB_COUNT);
      await expect(toggle).toHaveAccessibleName(SHOW_NAME);
      await expect(toggle).toHaveAttribute('aria-expanded', 'false');

      await toggle.click();

      await expect(page.locator(VISIBLE_CARD_SELECTOR)).toHaveCount(JOB_COUNT);
      await expect(toggle).toHaveAccessibleName(fr.experiences.hideEarlier);
      await expect(toggle).toHaveAttribute('aria-expanded', 'true');

      await toggle.click();

      await expect(page.locator(VISIBLE_CARD_SELECTOR)).toHaveCount(VISIBLE_JOB_COUNT);
      await expect(toggle).toHaveAccessibleName(SHOW_NAME);
    });
  });
}

test.describe('with JavaScript off', () => {
  // The build renders the toggle, which nothing could run: the page shows every job instead
  test.use({ javaScriptEnabled: false });

  for (const { width, height } of NO_SCRIPT_SCREENS) {
    test(`every job shows, without a toggle, on a ${width} px wide screen`, async ({ page }) => {
      await page.setViewportSize({ width, height });
      await page.goto(HOME_ROUTE);

      await expect(page.locator(VISIBLE_CARD_SELECTOR)).toHaveCount(JOB_COUNT);
      await expect(getToggle(page)).toBeHidden();
    });
  }
});

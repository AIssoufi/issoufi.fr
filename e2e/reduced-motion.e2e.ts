import { expect, type Page, test } from '@playwright/test';

import { LANGUAGES } from '../src/i18n/constants.ts';
import { fr } from '../src/i18n/fr.ts';
import { localizePath } from '../src/i18n/utils.ts';
import { PAGES } from '../src/utils/pages.ts';
import { listLastingAnimations } from './animations.ts';
import {
  HOME_ROUTE,
  INSTANT_ANIMATION_MAX_MS,
  MOBILE_SCREEN_WIDTHS_PX,
  PAGE_SELECTOR,
  PROJECT_CARD_SELECTOR,
  REDUCED_MOTION_SCREEN_WIDTHS_PX,
  SCREEN_HEIGHT_PX,
} from './constants.ts';
import { waitForPageContent } from './loading.ts';
import { getCheckedRoutes } from './utils.ts';

/** Desktop width of the screen of the control tests, without reduced motion. */
const [, DESKTOP_WIDTH_PX] = REDUCED_MOTION_SCREEN_WIDTHS_PX;

/** Milliseconds per second, to compare a duration that the browser writes in seconds. */
const MS_PER_SECOND = 1000;

/** Parameters of {@link openPage}. */
interface OpenPageParams {
  /** Browser page of the test. */
  page: Page;
  /** Route to open, such as `/en/`. */
  route: string;
}

/** Opens a route and waits until its page is whole: its chunk, its images and its web fonts. */
const openPage = async ({ page, route }: OpenPageParams) => {
  await page.goto(route);
  await expect(page.locator(PAGE_SELECTOR)).toBeVisible();
  await page.evaluate(waitForPageContent);
};

/** Describes the animations and transitions of the page that last longer than an instant. */
const listPageLastingAnimations = (page: Page) =>
  page.locator('html').evaluate(listLastingAnimations, { maxDurationMs: INSTANT_ANIMATION_MAX_MS });

/** Reads how the page scrolls to a section, the `scroll-behavior` of the document. */
const readScrollBehavior = (page: Page) =>
  page.locator('html').evaluate(element => getComputedStyle(element).scrollBehavior);

/**
 * Reads how long the first project card takes to change its border under the pointer, in
 * milliseconds: its `transition-duration`, which the browser writes in seconds.
 */
const readCardTransitionMs = async (page: Page) => {
  const duration = await page
    .locator(PROJECT_CARD_SELECTOR)
    .first()
    .evaluate(element => getComputedStyle(element).transitionDuration);
  return Number.parseFloat(duration) * MS_PER_SECOND;
};

// jsdom applies no media query and runs no animation, so only a real browser sees what still moves
for (const width of REDUCED_MOTION_SCREEN_WIDTHS_PX) {
  test.describe(`with reduced motion, on a ${width} px wide screen`, () => {
    test.use({ viewport: { width, height: SCREEN_HEIGHT_PX }, reducedMotion: 'reduce' });

    for (const language of LANGUAGES) {
      for (const route of getCheckedRoutes({ pages: PAGES, language })) {
        test(`${route} runs no animation`, async ({ page }) => {
          await openPage({ page, route });

          expect(
            await listPageLastingAnimations(page),
            `animations longer than ${INSTANT_ANIMATION_MAX_MS} ms`,
          ).toEqual([]);
        });
      }

      const homeRoute = localizePath({ path: HOME_ROUTE, language });
      test(`${homeRoute} jumps to a section at once`, async ({ page }) => {
        await openPage({ page, route: homeRoute });

        expect(await readScrollBehavior(page)).toBe('auto');
      });
    }

    test('a project card changes its border at once under the pointer', async ({ page }) => {
      await openPage({ page, route: HOME_ROUTE });

      await page.locator(PROJECT_CARD_SELECTOR).first().hover();

      expect(
        await listPageLastingAnimations(page),
        `animations longer than ${INSTANT_ANIMATION_MAX_MS} ms`,
      ).toEqual([]);
    });

    const hasMobileMenu = (MOBILE_SCREEN_WIDTHS_PX as readonly number[]).includes(width);
    if (hasMobileMenu) {
      // The app opens in French, the default language
      test('the mobile menu shows its links at once', async ({ page }) => {
        await openPage({ page, route: HOME_ROUTE });

        await page.getByRole('button', { name: fr.burgerMenu.open }).click();
        await expect(page.getByRole('link', { name: fr.sections.about })).toBeVisible();

        expect(
          await listPageLastingAnimations(page),
          `animations longer than ${INSTANT_ANIMATION_MAX_MS} ms`,
        ).toEqual([]);
      });
    }
  });
}

test.describe('without reduced motion', () => {
  test.use({
    viewport: { width: DESKTOP_WIDTH_PX, height: SCREEN_HEIGHT_PX },
    reducedMotion: 'no-preference',
  });

  // The checks above would pass on a site that never moves: these see the motion they refuse
  test('the home page scrolls smoothly to a section as before', async ({ page }) => {
    await openPage({ page, route: HOME_ROUTE });

    expect(await readScrollBehavior(page)).toBe('smooth');
  });

  test('a project card fades its border under the pointer as before', async ({ page }) => {
    await openPage({ page, route: HOME_ROUTE });

    expect(await readCardTransitionMs(page)).toBeGreaterThan(INSTANT_ANIMATION_MAX_MS);
  });
});

import { expect, type Locator, type Page, test } from '@playwright/test';

import { fr } from '../src/i18n/fr.ts';
import projectsData from '../src/pages/Home/Projects/.data/projects.json' with { type: 'json' };
import { ANIMATION_LOAD_DELAY_MS } from '../src/pages/Home/Projects/ProjectCard/ProjectAnimation/constants.ts';
import { describeAxeViolations, runAxeRules } from './axe.ts';
import {
  ANIMATION_FILE_PATTERN,
  ANIMATION_JUMP_TARGET_SELECTOR,
  CARD_ANIMATION_BUTTON_SELECTOR,
  CARD_ANIMATION_SELECTOR,
  CARD_THUMBNAIL_SELECTOR,
  FINGER_TARGET_SIZE_PX,
  HOME_ROUTE,
  PROJECT_ANIMATION_SCREENS,
  PROJECT_ANIMATION_SELECTOR,
  PROJECT_CARD_SELECTOR,
  SITE_HEADER_SELECTOR,
  SKIP_LINK_SELECTOR,
  SLOW_ASSET_DELAY_MS,
  SLOW_ASSET_PATTERN,
} from './constants.ts';
import { waitForPageContent } from './loading.ts';
import { watchPolicyViolations } from './securityPolicy.ts';
import { type HitArea, measureHitAreas } from './targets.ts';

/**
 * Rules of axe-core about the button of an animation, which the test of every page misses, since
 * it runs under reduced motion, without animations: a named button, out of the frame that screen
 * readers skip, in no other control, and large enough to hit (WCAG 2.5.8). They read the markup
 * only, so the animations of the page cannot fail them.
 */
const ANIMATION_BUTTON_AXE_RULES = [
  'button-name',
  'aria-hidden-focus',
  'nested-interactive',
  'target-size',
] as const;

/** Projects of the section, in the order of their cards. */
const PROJECTS: { featured?: boolean; animations?: { url: string }[] }[] = projectsData.projects;

/** Whether the project at a place of the list has an animation. */
const hasAnimation = (index: number) => (PROJECTS[index]?.animations ?? []).length > 0;

/** Place of the featured card, Fanal, whose animation comes in two sizes for the screen widths. */
const FEATURED_CARD_INDEX = PROJECTS.findIndex(({ featured }) => featured);

/** Place of the last card with an animation, the one furthest from the first screen. */
const LAST_ANIMATION_CARD_INDEX = PROJECTS.findLastIndex(
  ({ animations = [] }) => animations.length > 0,
);

/** Button of the animation of that card, which the measure of its finger target takes alone. */
const LAST_ANIMATION_BUTTON_SELECTOR = `${PROJECT_CARD_SELECTOR}:nth-child(${LAST_ANIMATION_CARD_INDEX + 1}) ${CARD_ANIMATION_BUTTON_SELECTOR}`;

/** Paths of the animation files that the page requests, from the moment the test calls it. */
interface AnimationRequests {
  /** Every path the page requested. */
  all: string[];
  /** Paths requested before the `load` event of the page, which must hold none. */
  beforeLoad: string[];
}

/** Collects the paths of the animation files that the page requests, such as `/fanal-960.avif`. */
const watchAnimationRequests = (page: Page): AnimationRequests => {
  const requests: AnimationRequests = { all: [], beforeLoad: [] };
  let isLoaded = false;
  page.on('load', () => {
    isLoaded = true;
  });
  page.on('request', request => {
    const { pathname } = new URL(request.url());
    if (!ANIMATION_FILE_PATTERN.test(pathname)) return;
    requests.all.push(pathname);
    if (!isLoaded) requests.beforeLoad.push(pathname);
  });
  return requests;
};

/** Whether an animation shows over the screenshot: loaded, opaque and visible. */
const isShown = (image: Locator) =>
  image.evaluate((element: HTMLImageElement) => {
    const { opacity, visibility } = getComputedStyle(element);
    const hasLoaded = element.complete && element.naturalWidth > 0;
    return hasLoaded && opacity === '1' && visibility === 'visible';
  });

/** Whether an animation is hidden, which shows the screenshot under it. */
const isHidden = (image: Locator) =>
  image.evaluate((element: HTMLImageElement) => getComputedStyle(element).visibility === 'hidden');

/** Width, in pixels, of the file that an animation shows. */
const getShownWidth = (image: Locator) =>
  image.evaluate((element: HTMLImageElement) => element.naturalWidth);

/** Path of the file that an animation shows, the one of its sources that the browser chose. */
const getShownPath = (image: Locator) =>
  image.evaluate((element: HTMLImageElement) => new URL(element.currentSrc).pathname);

/** Waits until an animation draws another frame than the one on the screen now. */
const waitForNextFrame = async (image: Locator) => {
  const frame = await image.screenshot();
  await expect.poll(async () => (await image.screenshot()).equals(frame)).toBe(false);
};

/** Name of the button of an animation while it plays, with the name of any project. */
const PAUSE_NAME = new RegExp(`^${fr.projects.animation.pause.replace('{{name}}', '\\S')}`);

/** Name of the button of an animation once paused, with the name of any project. */
const PLAY_NAME = new RegExp(`^${fr.projects.animation.play.replace('{{name}}', '\\S')}`);

/**
 * Lets time pass in the page, longer than a card that comes back on the screen takes to react: the
 * observer of the screen reports within a frame, and no animation waits longer than the delay
 * before its first download.
 */
const waitLongerThanReturn = (page: Page) =>
  page.evaluate(
    delayMs => new Promise(resolve => setTimeout(resolve, delayMs)),
    ANIMATION_LOAD_DELAY_MS * 2,
  );

/** Scrolls the page back to its top at once, which takes every card off the screen. */
const scrollToTop = (page: Page) =>
  page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));

/** Places of the cards that show, even in part, on the screen as it scrolls now. */
const getShownCardIndexes = (page: Page) =>
  page.locator(PROJECT_CARD_SELECTOR).evaluateAll(cards =>
    cards.flatMap((card, index) => {
      const { top, bottom } = card.getBoundingClientRect();
      const isOnScreen = top < window.innerHeight && bottom > 0;
      return isOnScreen ? [index] : [];
    }),
  );

/** Parameters of {@link getCardAnimation}. */
interface GetCardAnimationParams {
  /** Page of the test, open on the home page. */
  page: Page;
  /** Place of the card in the list, from 0. */
  index: number;
}

/** Animation of the card at a place of the list. */
const getCardAnimation = ({ page, index }: GetCardAnimationParams) =>
  page.locator(PROJECT_CARD_SELECTOR).nth(index).locator(CARD_ANIMATION_SELECTOR);

/** Waits until the animation of each card on the screen shows. */
const waitForShownAnimations = async (page: Page) => {
  const shownAnimationIndexes = (await getShownCardIndexes(page)).filter(hasAnimation);
  for (const index of shownAnimationIndexes) {
    await expect.poll(() => isShown(getCardAnimation({ page, index }))).toBe(true);
  }
};

/** Parameters of {@link jumpToSection}. */
interface JumpToSectionParams {
  /** Page of the test, open on the home page. */
  page: Page;
  /** Selector of the section to scroll to. */
  selector: string;
}

/**
 * Scrolls to a section as a link of the navigation does, smoothly under full motion
 * (`GlobalStyle`), and resolves once the scroll has ended.
 */
const jumpToSection = ({ page, selector }: JumpToSectionParams) =>
  page.evaluate(
    sectionSelector =>
      new Promise<void>(resolve => {
        window.addEventListener('scrollend', () => resolve(), { once: true });
        document.querySelector(sectionSelector)?.scrollIntoView();
      }),
    selector,
  );

for (const { width, height, featuredAnimationWidth } of PROJECT_ANIMATION_SCREENS) {
  test.describe(`on a ${width} px wide screen`, () => {
    test.use({ viewport: { width, height }, reducedMotion: 'no-preference' });

    test('the first load of the page downloads no animation, which shows once it ends', async ({
      page,
    }) => {
      const requests = watchAnimationRequests(page);
      // Slow images and fonts keep the page loading after React takes it over, as on a slow network
      await page.route(SLOW_ASSET_PATTERN, async route => {
        await new Promise(resolve => setTimeout(resolve, SLOW_ASSET_DELAY_MS));
        await route.continue();
      });

      // goto resolves once the load event has fired
      await page.goto(HOME_ROUTE);

      expect(requests.beforeLoad).toEqual([]);
      await waitForShownAnimations(page);
    });

    test('a card never shown on the screen downloads no animation', async ({ page }) => {
      const requests = watchAnimationRequests(page);

      await page.goto(HOME_ROUTE);
      await page.evaluate(waitForPageContent);
      await waitForShownAnimations(page);

      const shownIndexes = await getShownCardIndexes(page);
      const isNeverShown = (index: number) => !shownIndexes.includes(index);
      const neverShownIndexes = PROJECTS.map((_, index) => index).filter(isNeverShown);
      const neverShownAnimationUrls = neverShownIndexes.flatMap(index =>
        (PROJECTS[index]?.animations ?? []).map(({ url }) => url),
      );
      expect(neverShownAnimationUrls.length).toBeGreaterThan(0);
      // Without an image of its animation, a card has nothing to download
      for (const index of neverShownIndexes) {
        await expect(getCardAnimation({ page, index })).toHaveCount(0);
      }
      expect(requests.all.filter(path => neverShownAnimationUrls.includes(path))).toEqual([]);
    });

    test('a jump to another section downloads none of the animations it passes over', async ({
      page,
    }) => {
      const requests = watchAnimationRequests(page);
      await page.goto(HOME_ROUTE);
      await page.evaluate(waitForPageContent);
      await waitForShownAnimations(page);
      const shownBeforeIndexes = await getShownCardIndexes(page);

      await jumpToSection({ page, selector: ANIMATION_JUMP_TARGET_SELECTOR });

      const shownAfterIndexes = await getShownCardIndexes(page);
      const isPassedOver = (index: number) =>
        hasAnimation(index) &&
        !shownBeforeIndexes.includes(index) &&
        !shownAfterIndexes.includes(index);
      const passedIndexes = PROJECTS.map((_, index) => index).filter(isPassedOver);
      const passedAnimationUrls = passedIndexes.flatMap(index =>
        (PROJECTS[index]?.animations ?? []).map(({ url }) => url),
      );
      expect(passedAnimationUrls.length).toBeGreaterThan(0);
      // An animation mounts while its card is on the screen, so none can come after the scroll
      for (const index of passedIndexes) {
        await expect(getCardAnimation({ page, index })).toHaveCount(0);
      }
      expect(requests.all.filter(path => passedAnimationUrls.includes(path))).toEqual([]);
    });

    test('a card shows its moving animation on the screen, under the policy, and keeps it', async ({
      page,
    }) => {
      const violations = await watchPolicyViolations(page);
      await page.goto(HOME_ROUTE);
      const card = page.locator(PROJECT_CARD_SELECTOR).nth(LAST_ANIMATION_CARD_INDEX);
      const animation = card.locator(CARD_ANIMATION_SELECTOR);

      await card.scrollIntoViewIfNeeded();

      await expect.poll(() => isShown(animation)).toBe(true);
      await waitForNextFrame(animation);
      // Screen readers skip it, as they skip the screenshot
      await expect(card.locator(`[aria-hidden="true"] ${CARD_ANIMATION_SELECTOR}`)).toHaveCount(1);
      expect(violations).toEqual([]);

      await scrollToTop(page);
      await card.scrollIntoViewIfNeeded();
      await waitLongerThanReturn(page);

      expect(await isShown(animation)).toBe(true);
      await waitForNextFrame(animation);
    });

    test(`the Fanal card downloads and shows its ${featuredAnimationWidth} px animation alone`, async ({
      page,
    }) => {
      const requests = watchAnimationRequests(page);
      await page.goto(HOME_ROUTE);
      const card = page.locator(PROJECT_CARD_SELECTOR).nth(FEATURED_CARD_INDEX);
      const animation = card.locator(CARD_ANIMATION_SELECTOR);

      await card.scrollIntoViewIfNeeded();
      await expect.poll(() => isShown(animation)).toBe(true);

      expect(await getShownWidth(animation)).toBe(featuredAnimationWidth);
      const featuredUrls = (PROJECTS[FEATURED_CARD_INDEX]?.animations ?? []).map(({ url }) => url);
      const requestedFeaturedUrls = requests.all.filter(path => featuredUrls.includes(path));
      expect([...new Set(requestedFeaturedUrls)]).toEqual([await getShownPath(animation)]);
    });

    test('the button of a card hides its animation over the screenshot, off the screen and back', async ({
      page,
    }) => {
      await page.goto(HOME_ROUTE);
      const card = page.locator(PROJECT_CARD_SELECTOR).nth(LAST_ANIMATION_CARD_INDEX);
      const animation = card.locator(CARD_ANIMATION_SELECTOR);
      await card.scrollIntoViewIfNeeded();
      await expect.poll(() => isShown(animation)).toBe(true);
      // Screen readers reach the button, out of the frame that they skip
      await expect(card.locator('[aria-hidden="true"] button')).toHaveCount(0);

      await card.getByRole('button', { name: PAUSE_NAME }).focus();
      await page.keyboard.press('Enter');

      await expect.poll(() => isHidden(animation)).toBe(true);
      await expect(card.locator(CARD_THUMBNAIL_SELECTOR)).toBeVisible();
      const playButton = card.getByRole('button', { name: PLAY_NAME });
      await expect(playButton).toBeFocused();

      await scrollToTop(page);
      await card.scrollIntoViewIfNeeded();
      await waitLongerThanReturn(page);

      expect(await isHidden(animation)).toBe(true);

      await playButton.focus();
      await page.keyboard.press('Space');

      await expect.poll(() => isShown(animation)).toBe(true);
      await expect(card.getByRole('button', { name: PAUSE_NAME })).toBeFocused();
    });

    test('under a pointer, the button shows while its card is hovered or it has the focus', async ({
      page,
    }) => {
      await page.goto(HOME_ROUTE);
      const card = page.locator(PROJECT_CARD_SELECTOR).nth(LAST_ANIMATION_CARD_INDEX);
      await card.scrollIntoViewIfNeeded();
      await expect.poll(() => isShown(card.locator(CARD_ANIMATION_SELECTOR))).toBe(true);
      const button = card.getByRole('button', { name: PAUSE_NAME });

      await card.hover();
      await expect(button).toHaveCSS('opacity', '1');

      await page.mouse.move(0, 0);
      await expect(button).toHaveCSS('opacity', '0');

      // Tab reaches it from the last link of the card before, though it does not show
      const previousCard = page.locator(PROJECT_CARD_SELECTOR).nth(LAST_ANIMATION_CARD_INDEX - 1);
      await previousCard.getByRole('link').last().focus();
      await page.keyboard.press('Tab');

      await expect(button).toBeFocused();
      await expect(button).toHaveCSS('opacity', '1');
    });
  });

  test.describe(`on a ${width} px wide screen, for a visitor who asks to reduce motion`, () => {
    test.use({ viewport: { width, height }, reducedMotion: 'reduce' });

    test('no card shows or downloads an animation, even on the screen', async ({ page }) => {
      const requests = watchAnimationRequests(page);
      await page.goto(HOME_ROUTE);

      for (const card of await page.locator(PROJECT_CARD_SELECTOR).all()) {
        await card.scrollIntoViewIfNeeded();
        await page.evaluate(waitForPageContent);
      }

      // Without an image of an animation, the page has nothing to download, nor anything to pause
      await expect(page.locator(PROJECT_ANIMATION_SELECTOR)).toHaveCount(0);
      expect(requests.all).toEqual([]);
      await expect(page.locator(PROJECT_CARD_SELECTOR).getByRole('button')).toHaveCount(0);
    });
  });
}

test.describe('on a touch screen', () => {
  test.use({
    viewport: PROJECT_ANIMATION_SCREENS[0],
    hasTouch: true,
    isMobile: true,
    reducedMotion: 'no-preference',
  });

  test('the button of an animation always shows, and a tap hides the animation', async ({
    page,
  }) => {
    await page.goto(HOME_ROUTE);
    const card = page.locator(PROJECT_CARD_SELECTOR).nth(LAST_ANIMATION_CARD_INDEX);
    const animation = card.locator(CARD_ANIMATION_SELECTOR);
    await card.scrollIntoViewIfNeeded();
    await expect.poll(() => isShown(animation)).toBe(true);
    const button = card.getByRole('button', { name: PAUSE_NAME });

    await expect(button).toHaveCSS('opacity', '1');

    await button.tap();

    await expect.poll(() => isHidden(animation)).toBe(true);
    await expect(card.getByRole('button', { name: PLAY_NAME })).toHaveCSS('opacity', '1');
  });

  test('the button of an animation takes the taps of a finger, and passes axe-core, in both states', async ({
    page,
  }) => {
    await page.goto(HOME_ROUTE);
    const card = page.locator(PROJECT_CARD_SELECTOR).nth(LAST_ANIMATION_CARD_INDEX);
    await card.scrollIntoViewIfNeeded();
    await expect.poll(() => isShown(card.locator(CARD_ANIMATION_SELECTOR))).toBe(true);
    const isTooSmall = ({ width, height }: HitArea) =>
      width < FINGER_TARGET_SIZE_PX || height < FINGER_TARGET_SIZE_PX;

    for (const name of [PAUSE_NAME, PLAY_NAME]) {
      const button = card.getByRole('button', { name });
      await expect(button).toBeVisible();
      // Under full motion the page scrolls smoothly, and the measure would start before its own
      // scroll ends, at the edge of the screen: the button reaches the middle of the screen at once
      await button.evaluate(element =>
        element.scrollIntoView({ block: 'center', inline: 'center', behavior: 'instant' }),
      );
      const hitAreas = await page.evaluate(measureHitAreas, {
        controlSelector: LAST_ANIMATION_BUTTON_SELECTOR,
        excludedSelector: SKIP_LINK_SELECTOR,
        overlaySelector: SITE_HEADER_SELECTOR,
        maxReachPx: FINGER_TARGET_SIZE_PX,
      });
      const violations = await runAxeRules({ page, rules: ANIMATION_BUTTON_AXE_RULES });

      expect(hitAreas.length, 'buttons measured').toBeGreaterThan(0);
      expect(hitAreas.filter(isTooSmall), 'buttons smaller than a finger target').toEqual([]);
      expect(describeAxeViolations(violations)).toEqual([]);

      await button.tap();
    }
  });
});

test.describe('in forced colors mode', () => {
  test.use({
    viewport: PROJECT_ANIMATION_SCREENS[1],
    forcedColors: 'active',
    reducedMotion: 'no-preference',
  });

  test('the button of an animation keeps its border, and its icons the text color of the palette', async ({
    page,
  }) => {
    await page.goto(HOME_ROUTE);
    const card = page.locator(PROJECT_CARD_SELECTOR).nth(LAST_ANIMATION_CARD_INDEX);
    await card.scrollIntoViewIfNeeded();
    await expect.poll(() => isShown(card.locator(CARD_ANIMATION_SELECTOR))).toBe(true);
    await card.getByRole('button', { name: PAUSE_NAME }).focus();

    for (const name of [PAUSE_NAME, PLAY_NAME]) {
      const button = card.getByRole('button', { name });
      await expect(button).toBeFocused();
      await expect(button).toHaveCSS('opacity', '1');
      const { color, borderTopStyle, fill } = await button.evaluate(element => {
        const style = getComputedStyle(element);
        const icon = element.querySelector('svg');
        return {
          color: style.color,
          borderTopStyle: style.borderTopStyle,
          fill: icon ? getComputedStyle(icon).fill : '',
        };
      });

      expect(borderTopStyle).toBe('solid');
      expect(fill).toBe(color);

      await page.keyboard.press('Enter');
    }
  });
});

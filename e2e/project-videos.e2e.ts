import { expect, type Locator, type Page, test } from '@playwright/test';

import { fr } from '../src/i18n/fr.ts';
import projectsData from '../src/pages/Home/Projects/.data/projects.json' with { type: 'json' };
import { VIDEO_LOAD_DELAY_MS } from '../src/pages/Home/Projects/ProjectCard/ProjectVideo/constants.ts';
import { describeAxeViolations, runAxeRules } from './axe.ts';
import {
  CARD_THUMBNAIL_SELECTOR,
  CARD_VIDEO_BUTTON_SELECTOR,
  CARD_VIDEO_SELECTOR,
  FINGER_TARGET_SIZE_PX,
  HOME_ROUTE,
  PROJECT_CARD_SELECTOR,
  PROJECT_VIDEO_SCREENS,
  PROJECT_VIDEO_SELECTOR,
  SITE_HEADER_SELECTOR,
  SKIP_LINK_SELECTOR,
  SLOW_ASSET_DELAY_MS,
  SLOW_ASSET_PATTERN,
  VIDEO_FILE_PATTERN,
  VIDEO_JUMP_TARGET_SELECTOR,
} from './constants.ts';
import { waitForPageContent } from './loading.ts';
import { watchPolicyViolations } from './securityPolicy.ts';
import { type HitArea, measureHitAreas } from './targets.ts';

/**
 * Rules of axe-core about the button of a video, which the test of every page misses, since it
 * runs under reduced motion, without videos: a named button, out of the frame that screen readers
 * skip, in no other control, and large enough to hit (WCAG 2.5.8). They read the markup only, so
 * the animations of the page cannot fail them.
 */
const VIDEO_BUTTON_AXE_RULES = [
  'button-name',
  'aria-hidden-focus',
  'nested-interactive',
  'target-size',
] as const;

/** Projects of the section, in the order of their cards. */
const PROJECTS: { featured?: boolean; videos?: { url: string }[] }[] = projectsData.projects;

/** Whether the project at a place of the list has a video. */
const hasVideo = (index: number) => (PROJECTS[index]?.videos ?? []).length > 0;

/** Place of the featured card, Fanal, whose video comes in two sizes for the screen widths. */
const FEATURED_CARD_INDEX = PROJECTS.findIndex(({ featured }) => featured);

/** Place of the last card with a video, the one furthest from the first screen. */
const LAST_VIDEO_CARD_INDEX = PROJECTS.findLastIndex(({ videos = [] }) => videos.length > 0);

/** Button of the video of that card, which the measure of its finger target takes alone. */
const LAST_VIDEO_BUTTON_SELECTOR = `${PROJECT_CARD_SELECTOR}:nth-child(${LAST_VIDEO_CARD_INDEX + 1}) ${CARD_VIDEO_BUTTON_SELECTOR}`;

/** Paths of the video files that the page requests, from the moment the test calls it. */
interface VideoRequests {
  /** Every path the page requested. */
  all: string[];
  /** Paths requested before the `load` event of the page, which must hold none. */
  beforeLoad: string[];
}

/** Collects the paths of the video files that the page requests, such as `/fanal-960.webm`. */
const watchVideoRequests = (page: Page): VideoRequests => {
  const requests: VideoRequests = { all: [], beforeLoad: [] };
  let isLoaded = false;
  page.on('load', () => {
    isLoaded = true;
  });
  page.on('request', request => {
    const { pathname } = new URL(request.url());
    if (!VIDEO_FILE_PATTERN.test(pathname)) return;
    requests.all.push(pathname);
    if (!isLoaded) requests.beforeLoad.push(pathname);
  });
  return requests;
};

/** Whether a video plays: started, not paused, and past its first frame. */
const isPlaying = (video: Locator) =>
  video.evaluate((element: HTMLVideoElement) => !element.paused && element.currentTime > 0);

/** Whether a video is paused. */
const isPaused = (video: Locator) => video.evaluate((element: HTMLVideoElement) => element.paused);

/** Position of a video in its loop, in seconds. */
const getCurrentTime = (video: Locator) =>
  video.evaluate((element: HTMLVideoElement) => element.currentTime);

/** Width, in pixels, of the file that a video plays. */
const getVideoWidth = (video: Locator) =>
  video.evaluate((element: HTMLVideoElement) => element.videoWidth);

/** Path of the file that a video plays, the one of its sources that the browser chose. */
const getPlayedPath = (video: Locator) =>
  video.evaluate((element: HTMLVideoElement) => new URL(element.currentSrc).pathname);

/** Name of the button of a video while it plays, with the name of any project. */
const PAUSE_NAME = new RegExp(`^${fr.projects.video.pause.replace('{{name}}', '\\S')}`);

/** Name of the button of a video once paused, with the name of any project. */
const PLAY_NAME = new RegExp(`^${fr.projects.video.play.replace('{{name}}', '\\S')}`);

/**
 * Lets time pass in the page, longer than a card that comes back on the screen takes to play its
 * video again: the observer of the screen reports within a frame, and no video waits longer than
 * the delay before its first download.
 */
const waitLongerThanReplay = (page: Page) =>
  page.evaluate(
    delayMs => new Promise(resolve => setTimeout(resolve, delayMs)),
    VIDEO_LOAD_DELAY_MS * 2,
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

/** Parameters of {@link getCardVideo}. */
interface GetCardVideoParams {
  /** Page of the test, open on the home page. */
  page: Page;
  /** Place of the card in the list, from 0. */
  index: number;
}

/** Video of the card at a place of the list. */
const getCardVideo = ({ page, index }: GetCardVideoParams) =>
  page.locator(PROJECT_CARD_SELECTOR).nth(index).locator(CARD_VIDEO_SELECTOR);

/** Waits until the video of each card on the screen plays. */
const waitForShownVideosToPlay = async (page: Page) => {
  const shownVideoIndexes = (await getShownCardIndexes(page)).filter(hasVideo);
  for (const index of shownVideoIndexes) {
    await expect.poll(() => isPlaying(getCardVideo({ page, index }))).toBe(true);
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

for (const { width, height, featuredVideoWidth } of PROJECT_VIDEO_SCREENS) {
  test.describe(`on a ${width} px wide screen`, () => {
    test.use({ viewport: { width, height }, reducedMotion: 'no-preference' });

    test('the first load of the page downloads no video, which plays once it ends', async ({
      page,
    }) => {
      const requests = watchVideoRequests(page);
      // Slow images and fonts keep the page loading after React takes it over, as on a slow network
      await page.route(SLOW_ASSET_PATTERN, async route => {
        await new Promise(resolve => setTimeout(resolve, SLOW_ASSET_DELAY_MS));
        await route.continue();
      });

      // goto resolves once the load event has fired
      await page.goto(HOME_ROUTE);

      expect(requests.beforeLoad).toEqual([]);
      await waitForShownVideosToPlay(page);
    });

    test('a card never shown on the screen downloads no video', async ({ page }) => {
      const requests = watchVideoRequests(page);

      await page.goto(HOME_ROUTE);
      await page.evaluate(waitForPageContent);
      await waitForShownVideosToPlay(page);

      const shownIndexes = await getShownCardIndexes(page);
      const isNeverShown = (index: number) => !shownIndexes.includes(index);
      const neverShownIndexes = PROJECTS.map((_, index) => index).filter(isNeverShown);
      const neverShownVideoUrls = neverShownIndexes.flatMap(index =>
        (PROJECTS[index]?.videos ?? []).map(({ url }) => url),
      );
      expect(neverShownVideoUrls.length).toBeGreaterThan(0);
      // Without a video element, a card has nothing to download
      for (const index of neverShownIndexes) {
        await expect(getCardVideo({ page, index })).toHaveCount(0);
      }
      expect(requests.all.filter(path => neverShownVideoUrls.includes(path))).toEqual([]);
    });

    test('a jump to another section downloads none of the videos it passes over', async ({
      page,
    }) => {
      const requests = watchVideoRequests(page);
      await page.goto(HOME_ROUTE);
      await page.evaluate(waitForPageContent);
      await waitForShownVideosToPlay(page);
      const shownBeforeIndexes = await getShownCardIndexes(page);

      await jumpToSection({ page, selector: VIDEO_JUMP_TARGET_SELECTOR });

      const shownAfterIndexes = await getShownCardIndexes(page);
      const isPassedOver = (index: number) =>
        hasVideo(index) &&
        !shownBeforeIndexes.includes(index) &&
        !shownAfterIndexes.includes(index);
      const passedIndexes = PROJECTS.map((_, index) => index).filter(isPassedOver);
      const passedVideoUrls = passedIndexes.flatMap(index =>
        (PROJECTS[index]?.videos ?? []).map(({ url }) => url),
      );
      expect(passedVideoUrls.length).toBeGreaterThan(0);
      // A video mounts while its card is on the screen, so none can come after the scroll ended
      for (const index of passedIndexes) {
        await expect(getCardVideo({ page, index })).toHaveCount(0);
      }
      expect(requests.all.filter(path => passedVideoUrls.includes(path))).toEqual([]);
    });

    test('a card plays its video on the screen, under the policy, and pauses off it', async ({
      page,
    }) => {
      const violations = await watchPolicyViolations(page);
      await page.goto(HOME_ROUTE);
      const card = page.locator(PROJECT_CARD_SELECTOR).nth(LAST_VIDEO_CARD_INDEX);
      const video = card.locator(CARD_VIDEO_SELECTOR);

      await card.scrollIntoViewIfNeeded();

      await expect.poll(() => isPlaying(video)).toBe(true);
      await expect(video).toHaveCSS('opacity', '1');
      // Screen readers skip it, as they skip the screenshot
      await expect(card.locator(`[aria-hidden="true"] > ${CARD_VIDEO_SELECTOR}`)).toHaveCount(1);
      expect(violations).toEqual([]);

      await scrollToTop(page);

      await expect.poll(() => isPaused(video)).toBe(true);
      await expect(card.locator(CARD_THUMBNAIL_SELECTOR)).toBeVisible();

      await card.scrollIntoViewIfNeeded();

      await expect.poll(() => isPlaying(video)).toBe(true);
    });

    test(`the Fanal card downloads and plays its ${featuredVideoWidth} px video alone`, async ({
      page,
    }) => {
      const requests = watchVideoRequests(page);
      await page.goto(HOME_ROUTE);
      const card = page.locator(PROJECT_CARD_SELECTOR).nth(FEATURED_CARD_INDEX);
      const video = card.locator(CARD_VIDEO_SELECTOR);

      await card.scrollIntoViewIfNeeded();
      await expect.poll(() => isPlaying(video)).toBe(true);

      expect(await getVideoWidth(video)).toBe(featuredVideoWidth);
      const featuredUrls = (PROJECTS[FEATURED_CARD_INDEX]?.videos ?? []).map(({ url }) => url);
      const requestedFeaturedUrls = requests.all.filter(path => featuredUrls.includes(path));
      // The browser may request one file in several ranges, never the other sizes
      expect([...new Set(requestedFeaturedUrls)]).toEqual([await getPlayedPath(video)]);
    });

    test('the button of a card pauses its video, which stays paused off the screen and back', async ({
      page,
    }) => {
      await page.goto(HOME_ROUTE);
      const card = page.locator(PROJECT_CARD_SELECTOR).nth(LAST_VIDEO_CARD_INDEX);
      const video = card.locator(CARD_VIDEO_SELECTOR);
      await card.scrollIntoViewIfNeeded();
      await expect.poll(() => isPlaying(video)).toBe(true);
      // Screen readers reach the button, out of the frame that they skip
      await expect(card.locator('[aria-hidden="true"] button')).toHaveCount(0);

      await card.getByRole('button', { name: PAUSE_NAME }).focus();
      await page.keyboard.press('Enter');

      await expect.poll(() => isPaused(video)).toBe(true);
      const playButton = card.getByRole('button', { name: PLAY_NAME });
      await expect(playButton).toBeFocused();
      const pausedTime = await getCurrentTime(video);

      await scrollToTop(page);
      await card.scrollIntoViewIfNeeded();
      await waitLongerThanReplay(page);

      expect(await isPaused(video)).toBe(true);
      expect(await getCurrentTime(video)).toBe(pausedTime);
      // The paused video keeps its frame over the screenshot
      await expect(video).toHaveCSS('opacity', '1');

      await playButton.focus();
      await page.keyboard.press('Space');

      await expect.poll(() => isPlaying(video)).toBe(true);
      await expect(card.getByRole('button', { name: PAUSE_NAME })).toBeFocused();
    });

    test('under a pointer, the button shows while its card is hovered or it has the focus', async ({
      page,
    }) => {
      await page.goto(HOME_ROUTE);
      const card = page.locator(PROJECT_CARD_SELECTOR).nth(LAST_VIDEO_CARD_INDEX);
      await card.scrollIntoViewIfNeeded();
      await expect.poll(() => isPlaying(card.locator(CARD_VIDEO_SELECTOR))).toBe(true);
      const button = card.getByRole('button', { name: PAUSE_NAME });

      await card.hover();
      await expect(button).toHaveCSS('opacity', '1');

      await page.mouse.move(0, 0);
      await expect(button).toHaveCSS('opacity', '0');

      // Tab reaches it from the last link of the card before, though it does not show
      const previousCard = page.locator(PROJECT_CARD_SELECTOR).nth(LAST_VIDEO_CARD_INDEX - 1);
      await previousCard.getByRole('link').last().focus();
      await page.keyboard.press('Tab');

      await expect(button).toBeFocused();
      await expect(button).toHaveCSS('opacity', '1');
    });
  });

  test.describe(`on a ${width} px wide screen, for a visitor who asks to reduce motion`, () => {
    test.use({ viewport: { width, height }, reducedMotion: 'reduce' });

    test('no card plays or downloads a video, even on the screen', async ({ page }) => {
      const requests = watchVideoRequests(page);
      await page.goto(HOME_ROUTE);

      for (const card of await page.locator(PROJECT_CARD_SELECTOR).all()) {
        await card.scrollIntoViewIfNeeded();
        await page.evaluate(waitForPageContent);
      }

      // Without a video element, the page has nothing to download, nor any video to pause
      await expect(page.locator(PROJECT_VIDEO_SELECTOR)).toHaveCount(0);
      expect(requests.all).toEqual([]);
      await expect(page.locator(PROJECT_CARD_SELECTOR).getByRole('button')).toHaveCount(0);
    });
  });
}

test.describe('on a touch screen', () => {
  test.use({
    viewport: PROJECT_VIDEO_SCREENS[0],
    hasTouch: true,
    isMobile: true,
    reducedMotion: 'no-preference',
  });

  test('the button of a video always shows, and a tap pauses the video', async ({ page }) => {
    await page.goto(HOME_ROUTE);
    const card = page.locator(PROJECT_CARD_SELECTOR).nth(LAST_VIDEO_CARD_INDEX);
    const video = card.locator(CARD_VIDEO_SELECTOR);
    await card.scrollIntoViewIfNeeded();
    await expect.poll(() => isPlaying(video)).toBe(true);
    const button = card.getByRole('button', { name: PAUSE_NAME });

    await expect(button).toHaveCSS('opacity', '1');

    await button.tap();

    await expect.poll(() => isPaused(video)).toBe(true);
    await expect(card.getByRole('button', { name: PLAY_NAME })).toHaveCSS('opacity', '1');
  });

  test('the button of a video takes the taps of a finger, and passes axe-core, in both states', async ({
    page,
  }) => {
    await page.goto(HOME_ROUTE);
    const card = page.locator(PROJECT_CARD_SELECTOR).nth(LAST_VIDEO_CARD_INDEX);
    await card.scrollIntoViewIfNeeded();
    await expect.poll(() => isPlaying(card.locator(CARD_VIDEO_SELECTOR))).toBe(true);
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
        controlSelector: LAST_VIDEO_BUTTON_SELECTOR,
        excludedSelector: SKIP_LINK_SELECTOR,
        overlaySelector: SITE_HEADER_SELECTOR,
        maxReachPx: FINGER_TARGET_SIZE_PX,
      });
      const violations = await runAxeRules({ page, rules: VIDEO_BUTTON_AXE_RULES });

      expect(hitAreas.length, 'buttons measured').toBeGreaterThan(0);
      expect(hitAreas.filter(isTooSmall), 'buttons smaller than a finger target').toEqual([]);
      expect(describeAxeViolations(violations)).toEqual([]);

      await button.tap();
    }
  });
});

test.describe('in forced colors mode', () => {
  test.use({
    viewport: PROJECT_VIDEO_SCREENS[1],
    forcedColors: 'active',
    reducedMotion: 'no-preference',
  });

  test('the button of a video keeps its border, and its icons the text color of the palette', async ({
    page,
  }) => {
    await page.goto(HOME_ROUTE);
    const card = page.locator(PROJECT_CARD_SELECTOR).nth(LAST_VIDEO_CARD_INDEX);
    await card.scrollIntoViewIfNeeded();
    await expect.poll(() => isPlaying(card.locator(CARD_VIDEO_SELECTOR))).toBe(true);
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

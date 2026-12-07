import { expect, type Locator, type Page, test } from '@playwright/test';

import projectsData from '../src/pages/Home/Projects/.data/projects.json' with { type: 'json' };
import {
  CARD_THUMBNAIL_SELECTOR,
  CARD_VIDEO_SELECTOR,
  HOME_ROUTE,
  PROJECT_CARD_SELECTOR,
  PROJECT_VIDEO_SCREENS,
  PROJECT_VIDEO_SELECTOR,
  SLOW_ASSET_DELAY_MS,
  SLOW_ASSET_PATTERN,
  VIDEO_FILE_PATTERN,
  VIDEO_JUMP_TARGET_SELECTOR,
} from './constants.ts';
import { waitForPageContent } from './loading.ts';
import { watchPolicyViolations } from './securityPolicy.ts';

/** Projects of the section, in the order of their cards. */
const PROJECTS: { videos?: { url: string }[] }[] = projectsData.projects;

/** Whether the project at a place of the list has a video. */
const hasVideo = (index: number) => (PROJECTS[index]?.videos ?? []).length > 0;

/** Place of the last card with a video, the one furthest from the first screen. */
const LAST_VIDEO_CARD_INDEX = PROJECTS.findLastIndex(({ videos = [] }) => videos.length > 0);

/** Paths of the video files that the page requests, from the moment the test calls it. */
interface VideoRequests {
  /** Every path the page requested. */
  all: string[];
  /** Paths requested before the `load` event of the page, which must hold none. */
  beforeLoad: string[];
}

/** Collects the paths of the video files that the page requests, such as `/fanal.webm`. */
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

for (const { width, height } of PROJECT_VIDEO_SCREENS) {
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

      await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));

      await expect.poll(() => isPaused(video)).toBe(true);
      await expect(card.locator(CARD_THUMBNAIL_SELECTOR)).toBeVisible();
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

      // Without a video element, the page has nothing to download
      await expect(page.locator(PROJECT_VIDEO_SELECTOR)).toHaveCount(0);
      expect(requests.all).toEqual([]);
    });
  });
}

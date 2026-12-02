import type { Locator, Page } from '@playwright/test';

import { PAGE_SELECTOR, REACT_FIBER_KEY_PREFIX } from './constants.ts';

/**
 * Element that {@link isTakenOverByReact} checks: only its `evaluate` is used, so a test can fake
 * it.
 */
type CheckedElement = Pick<Locator, 'evaluate'>;

/** Page that {@link waitForReactTakeover} waits on: only its `waitForFunction` is used. */
type TakeoverPage = Pick<Page, 'waitForFunction'>;

/** Parameters of {@link isSelectorTakenOverByReact}. */
export interface SelectorTakeoverParams {
  /** CSS selector of the element to check: the first element that it matches. */
  selector: string;
  /** Start of the name of the property that React gives each element it takes over. */
  keyPrefix: string;
}

/**
 * Tells whether React has taken over the first element that a selector matches, as
 * {@link isTakenOverByReact} does for a locator. Runs in the browser, passed to
 * `page.waitForFunction`, so it uses nothing from outside its own body.
 *
 * @param params - Selector of the element, and the prefix of the fiber property of React.
 * @returns Whether the element holds a property named with the prefix; `false` while no element
 * matches the selector.
 *
 * @example
 * await page.waitForFunction(isSelectorTakenOverByReact, {
 *   selector: PAGE_SELECTOR,
 *   keyPrefix: REACT_FIBER_KEY_PREFIX,
 * });
 */
export const isSelectorTakenOverByReact = ({
  selector,
  keyPrefix,
}: SelectorTakeoverParams): boolean =>
  Object.keys(document.querySelector(selector) ?? {}).some(key => key.startsWith(keyPrefix));

/**
 * Waits until React has taken over the page that the build rendered, the `main` and everything in
 * it: until then, a click does nothing, and the page shows the state of the build rather than the
 * one of the visitor. Unlike `expect.poll`, it needs no `expect` of Playwright, which a helper that
 * Vitest also loads cannot import.
 *
 * @param page - Page of the test, open on a page that the build rendered.
 * @returns Once React has taken over the page. Rejects when it has not before the test times out.
 *
 * @example
 * await page.goto('/projects');
 * await waitForReactTakeover(page);
 */
export const waitForReactTakeover = async (page: TakeoverPage): Promise<void> => {
  await page.waitForFunction(isSelectorTakenOverByReact, {
    selector: PAGE_SELECTOR,
    keyPrefix: REACT_FIBER_KEY_PREFIX,
  });
};

/**
 * Tells whether React has taken over an element that the build rendered: until then, a click on it
 * does nothing, and it shows the state of the build rather than the one of the visitor. React takes
 * over the elements inside another one before that element, so a taken-over `main` tells that
 * everything in it is too.
 *
 * @param element - Element to check, found by a locator of the page.
 * @returns Whether React has given the element its fiber property.
 *
 * @example
 * await expect.poll(() => isTakenOverByReact(page.locator(PAGE_SELECTOR))).toBe(true);
 */
export const isTakenOverByReact = (element: CheckedElement): Promise<boolean> =>
  element.evaluate(
    (node, keyPrefix) => Object.keys(node).some(key => key.startsWith(keyPrefix)),
    REACT_FIBER_KEY_PREFIX,
  );

/**
 * Waits until the page has loaded what it shows: its eager images, wherever they stand, its lazy
 * images on the screen, the background images of its elements and their pseudo-elements, such as
 * the background photo of the page, then its web fonts. An image whose file fails to load counts
 * as loaded. Unlike the `networkidle` state of Playwright, it waits for no request that a test does
 * not measure, nor for a lazy image out of the screen, which never loads. Runs in the browser,
 * passed to `page.evaluate`, so it uses nothing from outside its own body.
 *
 * @example
 * await expect(page.locator(PAGE_SELECTOR)).toBeVisible();
 * await page.evaluate(waitForPageContent);
 */
export const waitForPageContent = async (): Promise<void> => {
  // Defined here rather than at the top of the module, which the page does not receive
  const PSEUDO_ELEMENTS = [null, '::before', '::after'];
  const URL_PATTERN = /url\(["']?([^"')]+)["']?\)/g;
  const DATA_URL_PREFIX = 'data:';
  // A pseudo-element without content, or not displayed, is not drawn
  const NO_CONTENT_VALUES = ['none', 'normal'];
  const HIDDEN_DISPLAY = 'none';
  const LAZY_LOADING = 'lazy';

  /** Tells whether an image waits to be near the screen before it loads. */
  const isLazy = (image: HTMLImageElement) => image.getAttribute('loading') === LAZY_LOADING;

  /** Tells whether the page draws an element, which only then downloads its background image. */
  const isDrawn = (element: Element) => element.getClientRects().length > 0;

  /** Resolves once an image has loaded its file or failed to. */
  const waitForImage = (image: HTMLImageElement) =>
    new Promise<void>(resolve => {
      if (image.complete) {
        resolve();
        return;
      }
      image.addEventListener('load', () => resolve(), { once: true });
      image.addEventListener('error', () => resolve(), { once: true });
    });

  /** Lists the images that intersect the screen, which the browser loads even when lazy. */
  const listImagesOnScreen = (images: HTMLImageElement[]) =>
    new Promise<HTMLImageElement[]>(resolve => {
      if (images.length === 0) {
        resolve([]);
        return;
      }
      const isOnScreen = new Map<Element, boolean>();
      // Its first callbacks give the state of every image observed, then it stops
      const observer = new IntersectionObserver(entries => {
        entries.forEach(({ target, isIntersecting }) => isOnScreen.set(target, isIntersecting));
        const hasEveryImageReported = isOnScreen.size === images.length;
        if (!hasEveryImageReported) return;
        observer.disconnect();
        resolve(images.filter(image => isOnScreen.get(image)));
      });
      images.forEach(image => observer.observe(image));
    });

  /** Tells whether a URL names a file to download, which a `data:` URL holds itself. */
  const isDownloadedUrl = (url: string) => url !== '' && !url.startsWith(DATA_URL_PREFIX);

  /** Lists the URLs of the files that an element and its pseudo-elements show as backgrounds. */
  const listBackgroundUrls = (element: Element) =>
    PSEUDO_ELEMENTS.flatMap(pseudoElement => {
      const style = getComputedStyle(element, pseudoElement);
      const hasContent = !NO_CONTENT_VALUES.includes(style.content);
      const isDrawn = pseudoElement === null || (hasContent && style.display !== HIDDEN_DISPLAY);
      if (!isDrawn) return [];
      return [...style.backgroundImage.matchAll(URL_PATTERN)]
        .map(([, url = '']) => url)
        .filter(isDownloadedUrl)
        .map(url => new URL(url, document.baseURI).href);
    });

  /**
   * Resolves once a background image has loaded its file or failed to. It loads the URL as an
   * image, which the browser takes from its memory cache, or from the request of the style still
   * running, rather than read the resource timing entries, which Chromium leaves out for some
   * backgrounds.
   */
  const waitForBackgroundImage = (url: string) => {
    const image = new Image();
    image.src = url;
    return waitForImage(image);
  };

  const images = [...document.images];
  const lazyImages = images.filter(isLazy);
  const eagerImages = images.filter(image => !isLazy(image));
  const lazyImagesOnScreen = await listImagesOnScreen(lazyImages);
  const drawnElements = [...document.querySelectorAll('*')].filter(isDrawn);
  const backgroundUrls = new Set(drawnElements.flatMap(listBackgroundUrls));

  await Promise.all([
    ...[...eagerImages, ...lazyImagesOnScreen].map(waitForImage),
    ...[...backgroundUrls].map(waitForBackgroundImage),
  ]);
  // The page is laid out by now, so it has requested every web font that its text needs
  await document.fonts.ready;
};

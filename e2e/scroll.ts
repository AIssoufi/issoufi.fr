/**
 * Reads the scroll position of the page. Runs in the browser, passed to `page.evaluate`, so it uses
 * nothing from outside its own body.
 *
 * @returns The distance the page is scrolled down, in CSS pixels.
 *
 * @example
 * await page.evaluate(getPageScrollY); // 300
 */
export const getPageScrollY = (): number => window.scrollY;

/**
 * Frames in a row without a move after which a page counts as still, a quarter of a second: a
 * smooth scroll takes its first step within one or two frames, then moves the page in each one.
 */
export const STILL_FRAME_COUNT = 15;

/**
 * Waits until the page has stopped scrolling, smooth scrolls included, whose first steps may leave
 * the page where a test expects it before they carry it away. Runs in the browser, passed to
 * `page.evaluate`, so it uses nothing from outside its own body.
 *
 * @param stillFrameCount - Frames in a row without a move after which the page counts as still.
 * @returns The distance the still page is scrolled down, in CSS pixels.
 *
 * @example
 * await page.evaluate(getSettledPageScrollY, STILL_FRAME_COUNT); // 0
 */
export const getSettledPageScrollY = (stillFrameCount: number): Promise<number> =>
  new Promise(resolve => {
    let lastScrollY = window.scrollY;
    let stillFrames = 0;

    /** Counts a frame without a move, or starts again from a frame that moved the page. */
    const checkFrame = () => {
      const { scrollY } = window;
      stillFrames = scrollY === lastScrollY ? stillFrames + 1 : 0;
      lastScrollY = scrollY;

      const isStill = stillFrames >= stillFrameCount;
      if (isStill) resolve(scrollY);
      else requestAnimationFrame(checkFrame);
    };

    requestAnimationFrame(checkFrame);
  });

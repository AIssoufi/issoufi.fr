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

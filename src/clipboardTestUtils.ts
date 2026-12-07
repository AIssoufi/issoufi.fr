/**
 * Gives the `navigator` of jsdom, which has no Clipboard API, the clipboard of a test: an object
 * with a `writeText` mock, as a browser offers it in a secure context, or nothing, as on a page
 * served over plain HTTP. It stays until the next call: a spec that gives one calls it again with
 * nothing after each test.
 *
 * @param clipboard - The clipboard to give, of any shape, to try a wrong one too. Leave it out
 *   for none.
 *
 * @example
 * const writeText = vi.fn().mockResolvedValue(undefined);
 * stubClipboard({ writeText });
 * // after the test
 * stubClipboard();
 */
export const stubClipboard = (clipboard?: unknown) => {
  Object.defineProperty(navigator, 'clipboard', { value: clipboard, configurable: true });
};

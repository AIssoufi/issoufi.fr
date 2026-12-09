/**
 * Makes `document.readyState` read the given state, as the browser does while it loads the page:
 * jsdom has loaded it already, so it always reads `complete`. Specs undo it with
 * `vi.restoreAllMocks()`.
 *
 * @param readyState - State to read, such as `interactive` while the images still load.
 * @returns The spy of the getter, which a spec may give another state.
 *
 * @example
 * setReadyState('interactive');
 * render(<ProjectAnimation files={FILES} />);
 * setReadyState('complete');
 * act(() => window.dispatchEvent(new Event('load')));
 */
export const setReadyState = (readyState: DocumentReadyState) =>
  vi.spyOn(document, 'readyState', 'get').mockReturnValue(readyState);

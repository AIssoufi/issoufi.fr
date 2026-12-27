/**
 * Event that Vite dispatches on `window` when a chunk loaded with a dynamic `import()` fails to
 * load, for example because a newer deployment removed it.
 * @see https://vite.dev/guide/build#load-error-handling
 */
export const PRELOAD_ERROR_EVENT = 'vite:preloadError';

/** Session storage key holding the time of the last reload for a missing chunk, in milliseconds. */
export const STALE_CHUNK_RELOAD_STORAGE_KEY = 'staleChunkReloadAt';

/**
 * Shortest time between two reloads for a missing chunk. A chunk that is still missing after a
 * reload is missing from the current deployment too: another reload would loop forever.
 */
export const STALE_CHUNK_RELOAD_COOLDOWN_MS = 60_000;

/**
 * Frames during which a page that opens is held at its top. A smooth scroll runs on the compositor
 * thread of the browser, which may move the page once more after a script has stopped it: always in
 * the first frame that follows, over 105 page changes measured in Chromium at three processor
 * speeds. The other frames are a margin, too short for a visitor to scroll in them.
 */
export const PAGE_TOP_HELD_FRAME_COUNT = 3;

/** Selector of the main heading of a page, the one that takes the focus after a navigation. */
export const PAGE_HEADING_SELECTOR = 'h1';

/** `tabindex` that lets a script focus an element without adding it to the `Tab` order. */
export const SCRIPT_ONLY_TAB_INDEX = -1;

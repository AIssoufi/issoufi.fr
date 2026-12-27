import {
  PAGE_HEADING_SELECTOR,
  PAGE_TOP_HELD_FRAME_COUNT,
  SCRIPT_ONLY_TAB_INDEX,
  STALE_CHUNK_RELOAD_COOLDOWN_MS,
} from './constants.ts';

/** Parameters of {@link isStaleChunkReloadAllowed}. */
interface IsStaleChunkReloadAllowedParams {
  /**
   * Time of the last reload for a missing chunk, in milliseconds since the epoch, as written to
   * session storage. `null`, missing or not a number when the page never reloaded for that.
   */
  lastReloadAt?: string | null;
  /** Current time, in milliseconds since the epoch. */
  now: number;
  /** Shortest time between two reloads. @default STALE_CHUNK_RELOAD_COOLDOWN_MS */
  cooldownMs?: number;
}

/**
 * Tells whether the page may reload to fetch the chunks of the current deployment, after a chunk
 * of the deployment it was opened with failed to load: only when it did not already reload for
 * that within the cooldown, so a chunk missing from the current deployment never causes a loop.
 *
 * @returns True when the page never reloaded for a missing chunk, when the last reload is older
 * than the cooldown, or when it is in the future (the clock was set back). False when `now` is
 * not a finite number, since the time since the last reload cannot be told.
 *
 * @example
 * isStaleChunkReloadAllowed({ lastReloadAt: null, now: 1_000_000 }); // true
 * isStaleChunkReloadAllowed({ lastReloadAt: '990000', now: 1_000_000 }); // false, 10 s ago
 * isStaleChunkReloadAllowed({ lastReloadAt: '900000', now: 1_000_000 }); // true, 100 s ago
 */
export function isStaleChunkReloadAllowed({
  lastReloadAt,
  now,
  cooldownMs = STALE_CHUNK_RELOAD_COOLDOWN_MS,
}: IsStaleChunkReloadAllowedParams): boolean {
  if (!Number.isFinite(now)) return false;

  const hasStoredTime = typeof lastReloadAt === 'string' && lastReloadAt.trim() !== '';
  const lastReloadTime = hasStoredTime ? Number(lastReloadAt) : NaN;
  if (!Number.isFinite(lastReloadTime)) return true;

  const elapsedMs = now - lastReloadTime;
  const isLastReloadInFuture = elapsedMs < 0;
  return isLastReloadInFuture || elapsedMs >= cooldownMs;
}

/**
 * Passes on the module of a lazily loaded page, or keeps the page loading when there is none.
 * When a chunk fails to load and `useReloadOnStaleChunk` reloads the page, Vite resolves the
 * dynamic import with `undefined` instead of rejecting it: rendering that as a page would throw
 * while the page reloads. A promise that never settles keeps `Suspense` waiting until the
 * reloaded page replaces this one. A failed import that does not reload still rejects,
 * since this only runs on success.
 *
 * @param module - What the dynamic import of the page resolved with.
 * @returns The module itself, or a promise that never settles when it is `undefined` or `null`.
 *
 * @example
 * const NotFound = lazy(() =>
 *   import('../pages/NotFound/index.ts').then(keepPendingWhileReloading),
 * );
 */
export function keepPendingWhileReloading<Module>(
  module: Module | null | undefined,
): Module | Promise<never> {
  return module ?? new Promise<never>(() => {});
}

/** Parameters of {@link showPageTop}. */
interface ShowPageTopParams {
  /**
   * Frames during which the page is held at its top. Nothing holds it when 0.
   * @default PAGE_TOP_HELD_FRAME_COUNT
   */
  heldFrameCount?: number;
}

/**
 * Shows the page from its top, at once, whatever scroll was running: a page that opens must not
 * follow the smooth scroll that led to the link of the footer on the page before it. Scrolls to the
 * top again in each of the next frames when the end of that scroll, which the browser had already
 * computed, moved the page (see {@link PAGE_TOP_HELD_FRAME_COUNT}).
 *
 * @returns Function that lets go of the page before the last frame, when another navigation starts.
 *
 * @example
 * useEffect(() => showPageTop(), [key]); // each navigation opens its page at the top
 */
export function showPageTop({
  heldFrameCount = PAGE_TOP_HELD_FRAME_COUNT,
}: ShowPageTopParams = {}): () => void {
  let frameId = 0;
  let heldFrames = 0;

  const scrollToTop = () => window.scrollTo({ top: 0, behavior: 'instant' });

  /** Holds the page at its top in the next frame, unless it was held long enough. */
  const holdNextFrame = () => {
    // Also true for a count that is not a number, which would hold the page for ever
    const isHeldLongEnough = !(heldFrames < heldFrameCount);
    if (isHeldLongEnough) return;

    frameId = requestAnimationFrame(() => {
      heldFrames += 1;
      const isBelowTop = window.scrollY > 0;
      if (isBelowTop) scrollToTop();
      holdNextFrame();
    });
  };

  scrollToTop();
  holdNextFrame();
  return () => cancelAnimationFrame(frameId);
}

/** Parameters of {@link focusPageHeading}. */
interface FocusPageHeadingParams {
  /** Element or document holding the page. Nothing is focused when `null`. @default document */
  root?: ParentNode | null;
  /**
   * Leaves the page where it is, such as at the top that {@link showPageTop} gives it, instead of
   * scrolling to a heading out of the screen. @default false
   */
  preventScroll?: boolean;
}

/**
 * Moves the focus to the main heading of the page, the first `h1` of `root`, so that keyboard and
 * screen reader users start on the new page after a navigation. A heading cannot take the focus
 * by itself: it gets `tabindex="-1"`, which lets this script focus it without adding it to the
 * `Tab` order, unless it already has a `tabindex`. Does nothing when `root` holds no `h1`.
 *
 * @example
 * focusPageHeading(); // the first h1 of the document has the focus
 */
export function focusPageHeading({
  root = document,
  preventScroll = false,
}: FocusPageHeadingParams = {}): void {
  const heading = root?.querySelector<HTMLElement>(PAGE_HEADING_SELECTOR);
  if (!heading) return;

  const hasOwnTabIndex = heading.hasAttribute('tabindex');
  if (!hasOwnTabIndex) heading.tabIndex = SCRIPT_ONLY_TAB_INDEX;
  heading.focus({ preventScroll });
}

/**
 * Reads the id that the fragment of a URL names: the fragment without its `#`, decoded, since the
 * router gives it as written in the URL (`#%C3%A0-propos`).
 *
 * @param hash - Fragment of the URL, with or without its `#`, as `useLocation` gives it.
 * @returns The id, or an empty string for a missing or empty fragment. A fragment that is not
 * valid percent-encoding is returned as it is.
 *
 * @example
 * getFragmentId('#projects'); // 'projects'
 * getFragmentId(''); // ''
 */
export function getFragmentId(hash?: unknown): string {
  if (typeof hash !== 'string') return '';

  const fragment = hash.startsWith('#') ? hash.slice(1) : hash;
  try {
    return decodeURIComponent(fragment);
  } catch {
    return fragment;
  }
}

/** Parameters of {@link focusFragmentTarget}. */
interface FocusFragmentTargetParams {
  /** Fragment of the URL, with or without its `#`, such as `#projects`. */
  hash?: unknown;
  /** Document holding the page. Nothing is focused when `null`. @default document */
  root?: Pick<Document, 'getElementById'> | null;
}

/**
 * Leads to the element that the fragment of the URL names, as the browser does for a link to a
 * fragment that the router follows without it: scrolls it to the top of the screen, below its
 * `scroll-margin-top`, smoothly unless the visitor asked to reduce motion (`GlobalStyle`), then
 * moves the focus to it without scrolling again, so that the next `Tab` starts from that section.
 * A section cannot take the focus by itself: it gets `tabindex="-1"`, as the heading of
 * {@link focusPageHeading}, unless it already has a `tabindex`.
 *
 * @returns True when the element exists and took the focus, false when the fragment is empty or
 * names no element of `root`, so that the caller can focus the page heading instead.
 *
 * @example
 * focusFragmentTarget({ hash: '#projects' }); // the section #projects is at the top, focused
 */
export function focusFragmentTarget({
  hash,
  root = document,
}: FocusFragmentTargetParams = {}): boolean {
  const id = getFragmentId(hash);
  if (!id) return false;

  const target = root?.getElementById(id);
  if (!target) return false;

  const hasOwnTabIndex = target.hasAttribute('tabindex');
  if (!hasOwnTabIndex) target.tabIndex = SCRIPT_ONLY_TAB_INDEX;
  target.scrollIntoView({ block: 'start' });
  target.focus({ preventScroll: true });
  return true;
}

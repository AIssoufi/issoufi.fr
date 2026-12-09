import { localizePath } from '../src/i18n/utils.ts';
import {
  GOOGLE_COUNTRY_HOST_PATTERN,
  GOOGLE_DOMAINS,
  NETWORK_PROTOCOLS,
  NOT_FOUND_ROUTE,
  SECURITY_POLICY_MESSAGE_PATTERN,
  TRAILING_DOT_PATTERN,
} from './constants.ts';

/** A page of the site, of which only the route matters here, such as an entry of `PAGES`. */
interface RoutedPage {
  /** Route of the page in the default language, e.g. `/projects`. */
  path?: unknown;
}

/** Parameters of {@link getCheckedRoutes}. */
interface GetCheckedRoutesParams {
  /** Pages of the site. Any value that is not an array counts as none. */
  pages?: readonly RoutedPage[] | null;
  /**
   * Language of the routes, one of `LANGUAGES` (`src/i18n/constants.ts`). Any other value counts
   * as the default language, whose routes have no prefix.
   */
  language?: unknown;
}

/** Tells whether a value is a route of the site: a string that starts with `/`. */
const isRoute = (value: unknown): value is string =>
  typeof value === 'string' && value.startsWith('/');

/**
 * Lists the routes the browser tests open in a language: the route of every page, in order, then
 * {@link NOT_FOUND_ROUTE} for the not found page, each behind the prefix of the language (see
 * `localizePath`), so the page opens in that language. Given `PAGES` (`src/utils/pages.ts`), it
 * covers a new page without any change to the tests.
 *
 * @returns Each route once, the not found route last. Entries that are not pages, and pages
 * whose path is not a string starting with `/`, are skipped.
 *
 * @example
 * getCheckedRoutes({ pages: [{ path: '/' }, { path: '/projects' }], language: 'en' });
 * // ['/en/', '/en/projects', '/en/browser-test-page-that-does-not-exist']
 */
export const getCheckedRoutes = ({ pages, language }: GetCheckedRoutesParams = {}): string[] => {
  const pageList = Array.isArray(pages) ? pages : [];
  const pageRoutes = pageList.map(page => page?.path).filter(isRoute);
  const routes = [...pageRoutes, NOT_FOUND_ROUTE].map(path => localizePath({ path, language }));
  return [...new Set(routes)];
};

/** Box of an element on the screen, in CSS pixels, as `boundingBox()` of Playwright returns it. */
export interface ScreenBox {
  /** Distance from the left edge of the screen to the left edge of the box. */
  x: number;
  /** Distance from the top edge of the screen to the top edge of the box. */
  y: number;
  /** Width of the box. */
  width: number;
  /** Height of the box. */
  height: number;
}

/** Tells whether a value is a box whose position and size are finite numbers. */
const isScreenBox = (value: unknown): value is ScreenBox => {
  if (typeof value !== 'object' || value === null) return false;

  const { x, y, width, height } = value as Partial<ScreenBox>;
  return [x, y, width, height].every(Number.isFinite);
};

/** Parameters of {@link getBoxCenterDistanceY}. */
interface GetBoxCenterDistanceParams {
  /** Box of the measured element, such as the GitHub icon. */
  box?: ScreenBox | null;
  /** Box of the element it should be centered on, such as the language toggle. */
  referenceBox?: ScreenBox | null;
}

/** Finds the vertical center of a box, or `NaN` when it is not a box of finite numbers. */
const getBoxCenterY = (box: unknown): number =>
  isScreenBox(box) ? box.y + box.height / 2 : Number.NaN;

/**
 * Measures how far apart the vertical centers of two boxes are, such as a tooltip and the control
 * it shows on the left of.
 *
 * @returns The distance in CSS pixels, never negative, or `NaN` when either box is missing or
 * holds a value that is not a finite number, so that any comparison with it fails.
 *
 * @example
 * getBoxCenterDistanceY({
 *   box: { x: 590, y: 456.5, width: 140, height: 31 },
 *   referenceBox: { x: 735, y: 450, width: 44, height: 44 },
 * }); // 0
 */
export const getBoxCenterDistanceY = ({ box, referenceBox }: GetBoxCenterDistanceParams = {}) =>
  Math.abs(getBoxCenterY(box) - getBoxCenterY(referenceBox));

/**
 * Finds the bottom edge of a box, such as one that Playwright's `boundingBox()` returns.
 *
 * @param box - Box of an element on the screen.
 * @returns Its distance from the top of the screen in CSS pixels, or `NaN` when the box is
 * missing or holds a value that is not a finite number, so that any comparison with it fails.
 *
 * @example
 * getBoxBottom({ x: 1374, y: 361, width: 46, height: 78 }); // 439
 */
export const getBoxBottom = (box?: ScreenBox | null): number =>
  isScreenBox(box) ? box.y + box.height : Number.NaN;

/** Parameters of {@link isBoxInside}. */
interface IsBoxInsideParams {
  /** Box that should show whole, such as a tooltip. */
  box?: ScreenBox | null;
  /**
   * Box that should hold it, such as the screen: at `x` and `y` 0, with the size of the viewport.
   */
  container?: ScreenBox | null;
}

/**
 * Tells whether a box lies whole inside another, such as a tooltip that the screen shows without
 * cutting any of its sides. A box that touches an edge of the container is inside it.
 *
 * @returns `false` when either box is missing or holds a value that is not a finite number.
 *
 * @example
 * isBoxInside({
 *   box: { x: 590, y: 380, width: 140, height: 31 },
 *   container: { x: 0, y: 0, width: 800, height: 800 },
 * }); // true
 */
export const isBoxInside = ({ box, container }: IsBoxInsideParams = {}): boolean => {
  if (!isScreenBox(box) || !isScreenBox(container)) return false;

  const isInsideHorizontally =
    box.x >= container.x && box.x + box.width <= container.x + container.width;
  const isInsideVertically = getBoxBottom(box) <= getBoxBottom(container) && box.y >= container.y;
  return isInsideHorizontally && isInsideVertically;
};

/** Parameters of {@link isBoxBelow}. */
interface IsBoxBelowParams {
  /** Box that should start lower, such as the description of a job card. */
  box?: ScreenBox | null;
  /** Box that it should follow, such as the summary of the card. */
  reference?: ScreenBox | null;
}

/**
 * Tells whether a box starts below another, as blocks stacked one after the other do: its top
 * edge is at the bottom edge of the reference or lower. A box beside the reference, which starts
 * higher than its bottom, is not below it.
 *
 * @returns `false` when either box is missing or holds a value that is not a finite number.
 *
 * @example
 * isBoxBelow({
 *   box: { x: 16, y: 72, width: 520, height: 300 },
 *   reference: { x: 16, y: 16, width: 900, height: 44 },
 * }); // true
 */
export const isBoxBelow = ({ box, reference }: IsBoxBelowParams = {}): boolean =>
  isScreenBox(box) && box.y >= getBoxBottom(reference);

/** Parameters of {@link isBoxAfter}. */
interface IsBoxAfterParams {
  /** Box that should come next, such as the link to GitHub. */
  box?: ScreenBox | null;
  /** Box that it should follow, such as the link to the CV. */
  reference?: ScreenBox | null;
}

/**
 * Tells whether a box comes after another in the order of reading, as the items of a row that
 * wraps do: on the same row, at the same top and right of the reference, or on a row below it
 * (see {@link isBoxBelow}).
 *
 * @returns `false` when either box is missing or holds a value that is not a finite number.
 *
 * @example
 * isBoxAfter({
 *   box: { x: 230, y: 690, width: 96, height: 44 },
 *   reference: { x: 48, y: 690, width: 174, height: 44 },
 * }); // true
 */
export const isBoxAfter = ({ box, reference }: IsBoxAfterParams = {}): boolean => {
  if (!isScreenBox(box) || !isScreenBox(reference)) return false;

  const isOnItsRow = box.y === reference.y;
  const isOnItsRight = box.x >= reference.x + reference.width;
  return (isOnItsRow && isOnItsRight) || isBoxBelow({ box, reference });
};

/** Size of the screen of a page, as `page.viewportSize()` of Playwright returns it. */
interface ViewportSize {
  /** Width of the screen, in CSS pixels. */
  width: number;
  /** Height of the screen, in CSS pixels. */
  height: number;
}

/** Tells whether a value is a length that a box can have: a finite number. */
const isLength = (value: unknown): value is number => Number.isFinite(value);

/**
 * Builds the box of the whole screen of a page from its size, to check with {@link isBoxInside}
 * that an element shows whole on it.
 *
 * @param viewport - Size of the screen, such as the one that `page.viewportSize()` returns.
 * @returns The box at `x` and `y` 0, or `null` when the size is missing or holds a value that is
 * not a finite number, as `viewportSize()` returns `null` for a page without a fixed size; no box
 * is inside `null`.
 *
 * @example
 * getScreenBox({ width: 568, height: 320 }); // { x: 0, y: 0, width: 568, height: 320 }
 */
export const getScreenBox = (viewport?: ViewportSize | null): ScreenBox | null => {
  const width = viewport?.width;
  const height = viewport?.height;
  if (!isLength(width) || !isLength(height)) return null;

  return { x: 0, y: 0, width, height };
};

/**
 * Tells whether a host belongs to Google: one of the {@link GOOGLE_DOMAINS} or a subdomain of one,
 * such as `fonts.googleapis.com`, or a country domain of the search engine, such as `google.fr`.
 *
 * @param hostname - Host of a URL, without its port, e.g. `fonts.gstatic.com`. Its case, the
 * spaces around it and a trailing dot do not count.
 * @returns `false` for any other host, such as `notgoogle.com` or `google.com.example.org`, and
 * for a value that is not a string.
 *
 * @example
 * isGoogleHost('fonts.googleapis.com'); // true
 * isGoogleHost('issoufi.fr'); // false
 */
export const isGoogleHost = (hostname?: unknown): boolean => {
  if (typeof hostname !== 'string') return false;

  const host = hostname.trim().toLowerCase().replace(TRAILING_DOT_PATTERN, '');
  const isGoogleDomain = GOOGLE_DOMAINS.some(
    domain => host === domain || host.endsWith(`.${domain}`),
  );
  return isGoogleDomain || GOOGLE_COUNTRY_HOST_PATTERN.test(host);
};

/**
 * Tells whether a request goes to Google, as Playwright gives its URL: a URL of the web or of a
 * WebSocket whose host belongs to Google (see {@link isGoogleHost}).
 *
 * @param url - Absolute URL of the request, e.g. `https://fonts.googleapis.com/css2?family=A`.
 * @returns `false` for a URL of another host, for a URL that goes to no host, such as a `data:`
 * URL, and for a value that is not a valid absolute URL.
 *
 * @example
 * isGoogleUrl('https://fonts.gstatic.com/s/montserrat/v31/a.woff2'); // true
 * isGoogleUrl('http://localhost:4173/fonts/montserrat-latin.woff2'); // false
 */
export const isGoogleUrl = (url?: unknown): boolean => {
  if (typeof url !== 'string' || !URL.canParse(url)) return false;

  const { protocol, hostname } = new URL(url);
  const goesToAHost = (NETWORK_PROTOCOLS as readonly string[]).includes(protocol);
  return goesToAHost && isGoogleHost(hostname);
};

/**
 * Tells whether a message of the browser console is about a security policy of the page (see
 * {@link SECURITY_POLICY_MESSAGE_PATTERN}): something that its Content Security Policy blocked,
 * or a directive of its Content Security Policy or Permissions-Policy that the browser refused.
 *
 * @param text - Text of the console message, as Playwright gives it.
 * @returns `false` for any other message, and for a value that is not a string.
 *
 * @example
 * isSecurityPolicyMessage("Loading 'x.png' violates the Content Security Policy"); // true
 * isSecurityPolicyMessage('Failed to load resource: … a status of 404 (Not Found)'); // false
 */
export const isSecurityPolicyMessage = (text?: unknown): boolean =>
  typeof text === 'string' && SECURITY_POLICY_MESSAGE_PATTERN.test(text);

/** Point of the screen, in CSS pixels from its top left corner. */
export interface ScreenPoint {
  /** Distance from the left edge of the screen. */
  x: number;
  /** Distance from the top edge of the screen. */
  y: number;
}

/**
 * Finds the middle of the screen of a page from its size, such as the point where a scroll
 * gesture over a full-screen menu starts.
 *
 * @param viewport - Size of the screen, such as the one that `page.viewportSize()` returns.
 * @returns The middle of the screen, or `null` when the size is missing or holds a value that is
 * not a finite number (see {@link getScreenBox}).
 *
 * @example
 * getScreenCenter({ width: 568, height: 320 }); // { x: 284, y: 160 }
 */
export const getScreenCenter = (viewport?: ViewportSize | null): ScreenPoint | null => {
  const screen = getScreenBox(viewport);
  return screen && { x: screen.width / 2, y: screen.height / 2 };
};

/**
 * Tells whether a browser lacks the DevTools protocol, which a test needs to scroll with a gesture
 * or to read the accessibility tree that screen readers get.
 *
 * @param browserName - Name of the browser of the test, as Playwright gives it.
 * @returns `true` in every browser but Chromium, and for a value that is not a string.
 *
 * @example
 * lacksDevToolsProtocol('chromium'); // false
 * lacksDevToolsProtocol('webkit'); // true
 */
export const lacksDevToolsProtocol = (browserName?: unknown): boolean => browserName !== 'chromium';

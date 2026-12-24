import type { HeaderRule } from '../types.ts';
import { ASSETS_DIR } from './files.ts';

/**
 * How long a browser keeps a file of {@link ASSETS_DIR} without asking the server again: a year of
 * 365 days, the usual lifetime of a file that never changes.
 */
export const HASHED_ASSET_MAX_AGE_SECONDS = 31_536_000;

/**
 * Directives of the Content Security Policy of the site, which lists where a page may load each
 * kind of resource from: its own origin only, the scripts with no inline script nor `eval`. Every
 * file of the site is served by its own origin, and the site sends nothing to another one.
 * @see https://developer.mozilla.org/docs/Web/HTTP/Guides/CSP
 */
const CONTENT_SECURITY_POLICY_DIRECTIVES: readonly string[] = [
  "default-src 'self'",
  "script-src 'self'",
  // styled-components writes its rules in <style> elements, as the font-faces plugin of
  // vite.config.ts does for the @font-face rules
  "style-src 'self' 'unsafe-inline'",
  // Lets a style draw an image written in the code as a data URL, which needs no request, as the
  // placeholder of each background photo is (placeholderUrl, src/utils/pages.ts)
  "img-src 'self' data:",
  "font-src 'self'",
  "connect-src 'self'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'none'",
  // No site may show a page in a frame, which would let it trick a visitor into clicking it
  "frame-ancestors 'none'",
];

/**
 * How long a browser keeps opening the site over HTTPS only, after a response that asked it to:
 * a year of 365 days, the shortest lifetime that the HSTS preload list accepts.
 * @see https://hstspreload.org/#deployment-recommendations
 */
export const HSTS_MAX_AGE_SECONDS = 31_536_000;

/**
 * Security headers of every response of the site, which {@link HEADER_RULES} give to Cloudflare
 * Pages and `vite preview` sends too, so the browser tests run under the same policy:
 * - `Content-Security-Policy`: the directives of {@link CONTENT_SECURITY_POLICY_DIRECTIVES};
 * - `Strict-Transport-Security`: HTTPS only, for this host alone: the mail names of the domain
 * serve no HTTPS, so its subdomains and the preload list wait for a decision of the site owner
 * (`docs/deployment/hosting.md`, HTTP headers);
 * - `Permissions-Policy`: no camera, microphone nor location, which the site never uses. It names
 * no feature that a browser does not know, such as `browsing-topics`, which Chromium dropped and
 * reports in the console;
 * - `X-Frame-Options`: no frame, for the browsers that do not read `frame-ancestors`;
 * - `Cross-Origin-Opener-Policy`: a page opened from another site gets no handle on the window of
 * the site, nor the other way round;
 * - `X-Content-Type-Options`: a browser reads a file as the type that the response declares, and
 * never guesses another one from its content;
 * - `Referrer-Policy`: another site learns which origin sent a visitor, never the path of the page.
 *
 * Cloudflare sends these last two by default: stating them keeps the browser tests under them, and
 * keeps a change of those defaults from changing what the site sends.
 */
export const SECURITY_HEADERS: Readonly<Record<string, string>> = {
  'Content-Security-Policy': CONTENT_SECURITY_POLICY_DIRECTIVES.join('; '),
  'Strict-Transport-Security': `max-age=${HSTS_MAX_AGE_SECONDS}`,
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=()',
  'X-Frame-Options': 'DENY',
  'Cross-Origin-Opener-Policy': 'same-origin',
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
};

/**
 * Host of the production deployment of the Cloudflare Pages project (`issoufi-fr`, the
 * `--project-name` of `.github/workflows/ci.yml`), which serves the same site as `issoufi.fr`.
 * Each branch preview has a subdomain of its own (`develop.issoufi-fr.pages.dev`), which
 * Cloudflare already keeps out of search engines.
 */
export const PAGES_PROJECT_HOST = 'issoufi-fr.pages.dev';

/**
 * Headers that keep search engines from indexing a page, so that only `issoufi.fr` shows in their
 * results, not a second host of the same content.
 * @see https://developers.google.com/search/docs/crawling-indexing/robots-meta-tag
 */
export const NO_INDEX_HEADERS: Readonly<Record<string, string>> = { 'X-Robots-Tag': 'noindex' };

/**
 * Rules of the `_headers` file of the build (`HEADERS_FILE_NAME` in `files.ts`). Cloudflare Pages
 * gives a response the headers of every rule whose path matches it. Every file gets the
 * {@link SECURITY_HEADERS}, and every file served by {@link PAGES_PROJECT_HOST} the
 * {@link NO_INDEX_HEADERS} too: its rule names that host, so the responses of `issoufi.fr` and of
 * the branch previews do not match it. The files of {@link ASSETS_DIR} have a hash of their content
 * in their name, so a new content gets a new URL: browsers keep them a year without revalidating
 * them (`immutable`), the copies of the web fonts that the pages load included. Every other file
 * keeps the default cache policy of Cloudflare Pages, which revalidates it: the HTML pages,
 * `robots.txt` and `sitemap.xml`, whose URL never changes, and the files copied from `public/`,
 * whose name stays the same when their content changes, such as the font files of `public/fonts/`,
 * which other scripts read there.
 */
export const HEADER_RULES: readonly HeaderRule[] = [
  { path: '/*', headers: SECURITY_HEADERS },
  { path: `https://${PAGES_PROJECT_HOST}/*`, headers: NO_INDEX_HEADERS },
  {
    path: `/${ASSETS_DIR}/*`,
    headers: { 'Cache-Control': `public, max-age=${HASHED_ASSET_MAX_AGE_SECONDS}, immutable` },
  },
];

/**
 * Path pattern of a rule of `_headers`: a path that starts with `/`, no space, either alone or
 * after `https://` and a host, which then limits the rule to that host: labels of lowercase
 * letters, digits and inner hyphens, parted by dots, as the hosts of requests are written.
 * Cloudflare Pages accepts no other protocol nor a port in an absolute URL, and the placeholders of
 * a host (`https://:project.pages.dev/*`) are refused too: a rule names its host.
 */
export const HEADER_PATH_PATTERN =
  /^(?:https:\/\/[a-z\d](?:[a-z\d-]*[a-z\d])?(?:\.[a-z\d](?:[a-z\d-]*[a-z\d])?)*)?\/\S*$/;

/** Name of an HTTP header: a token of RFC 9110, such as `Cache-Control`. */
export const HEADER_NAME_PATTERN = /^[\w!#$%&'*+.^`|~-]+$/;

/** A line break, which would end a line of `_headers` early. */
export const LINE_BREAK_PATTERN = /[\r\n]/;

/** Indent of each header under the path of its rule, in `_headers`. */
export const HEADER_INDENT = '  ';

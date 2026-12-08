// @ts-check
// Addresses of the production site, the files that a deployed site must serve, and the attempts
// of the smoke test.

/**
 * Address of the production site, normalized as `URL` writes it: the site that the smoke test
 * checks when it gets no URL, and that {@link REDIRECTED_SITE_URLS} must redirect to. The app
 * builds its canonical URLs from its own `SITE_URL` (`src/utils/pages.ts`), written without the
 * trailing slash, and `public/robots.txt` declares its sitemap at the same address: the
 * `production address` tests of `scripts/ci/utils/smoke-test-report.spec.js` fail when one of
 * the three changes alone.
 */
export const SITE_URL = 'https://issoufi.fr/';

/**
 * Other addresses of the production site, without HTTPS and with `www`, which must redirect to
 * {@link SITE_URL} in one hop. The redirects are set in Cloudflare, so the CI checks them on
 * `main` only. `http://www.issoufi.fr/` took two hops, through `https://www.issoufi.fr/`, until
 * the redirect rule of `www` matched HTTP too (issue #230).
 */
export const REDIRECTED_SITE_URLS = [
  'http://issoufi.fr/',
  'http://www.issoufi.fr/',
  'https://www.issoufi.fr/',
];

/**
 * A file of the build, other than a page, that a deployed site must serve unchanged.
 * @typedef {object} ServedAsBuiltFile
 * @property {string} name - Name of the file, e.g. `sitemap.xml`.
 * @property {boolean} [isInEveryFolder] - Whether the site serves the copy of the file of each
 * folder of the build, such as `en/`, rather than the one of its root only, which it does when
 * this is left out.
 * @property {string} [mediaType] - Media type that the site must send it with, the `Content-Type`
 * of the response without its parameters. Left out, any media type passes.
 */

/**
 * Files of the build, other than its pages, that a deployed site must serve unchanged: at its
 * root, where search engines look for them, `robots.txt` and the `sitemap.xml` that it declares;
 * and the web app manifest of each language, at the root and in the folder of each other language
 * (`en/manifest.webmanifest`), with the media type that browsers expect of a manifest, as
 * `WEB_MANIFEST_FILE_NAME` and `WEB_MANIFEST_MEDIA_TYPE` of `src/utils/webManifest.ts` name them.
 * The smoke test compares each one with the build.
 * @type {readonly ServedAsBuiltFile[]}
 */
export const SERVED_AS_BUILT_FILES = [
  { name: 'robots.txt' },
  { name: 'sitemap.xml' },
  { name: 'manifest.webmanifest', isInEveryFolder: true, mediaType: 'application/manifest+json' },
];

/**
 * Path that no page uses, requested to check the not found page, behind the folder of the page for
 * a not found page in a folder, such as `/en/smoke-test-page-that-does-not-exist`.
 */
export const MISSING_PAGE_ROUTE = '/smoke-test-page-that-does-not-exist';

/** Number of times the smoke test checks the site before failing, while a deployment spreads. */
export const SMOKE_TEST_ATTEMPTS = 5;

/** Pause between two attempts of the smoke test, in milliseconds. */
export const SMOKE_TEST_RETRY_DELAY_MS = 5000;

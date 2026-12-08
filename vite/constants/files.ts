/**
 * Folder of the hashed scripts in the build: Vite's default `build.assetsDir`. `pnpm size` only
 * counts the scripts of this folder (`ASSETS_SUBDIR` in `scripts/ci/constants/build.mjs`): keep
 * both equal. Browsers keep its files a year (`HEADER_RULES` in `headers.ts`), so each one needs a
 * hash of its content in its name, and `public/` no folder of this name, whose files Vite would
 * copy into it as they are: `vite.config.spec.ts` checks both.
 */
export const ASSETS_DIR = 'assets';

/**
 * File of the build that sets the HTTP headers that Cloudflare Pages adds to the files it serves,
 * by path. Cloudflare Pages reads it and does not serve it.
 * @see https://developers.cloudflare.com/pages/configuration/headers/
 */
export const HEADERS_FILE_NAME = '_headers';

/**
 * Name of the file that sets the redirects of Cloudflare Pages, which reads it at the root of the
 * build and does not serve it. `public/_redirects` reaches the build as it is.
 * @see https://developers.cloudflare.com/pages/configuration/redirects/
 */
export const REDIRECTS_FILE_NAME = '_redirects';

/**
 * File of `public/` that tells the crawlers of search engines what to read and where the sitemap
 * is.
 */
export const ROBOTS_FILE_NAME = 'robots.txt';

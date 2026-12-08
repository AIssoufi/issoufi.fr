// @ts-check
// Folders, paths and pages of the production build.

/** Folder of the production build, relative to the project root. */
export const DIST_DIR = 'dist';

/**
 * Folder of the hashed scripts and style sheets, relative to {@link DIST_DIR}, where
 * `vite.config.ts` writes the chunks (`ASSETS_DIR` in `vite/constants/files.ts`): keep both equal.
 */
export const ASSETS_SUBDIR = 'assets';

/** Folder whose files Vite copies unchanged to the root of the build. */
export const PUBLIC_DIR = 'public';

/**
 * HTML pages of the build, one per route: at its root for the default language, and in the folder
 * of the prefix of each other language, such as `en/projects.html`.
 */
export const HTML_FILE_PATTERN = /\.html$/;

/** Separator of the folders in a path of the build and in a route. */
export const PATH_SEPARATOR = '/';

/** Separators of the folders in a path that Node.js lists on Windows. */
export const WINDOWS_PATH_SEPARATOR_PATTERN = /\\/g;

/** Route of the home page. */
export const HOME_PAGE_ROUTE = '/';

/** Page of the build served at {@link HOME_PAGE_ROUTE}. */
export const HOME_PAGE_FILE = 'index.html';

/**
 * Page of the build that Cloudflare Pages serves, with a 404, for any unknown path: the one of the
 * closest folder up the path, such as `en/404.html` for an unknown path under `/en/`.
 */
export const NOT_FOUND_PAGE_FILE = '404.html';

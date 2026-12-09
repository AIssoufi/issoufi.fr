// @ts-check
import {
  HOME_PAGE_FILE,
  HOME_PAGE_ROUTE,
  HTML_FILE_PATTERN,
  NOT_FOUND_PAGE_FILE,
  PATH_SEPARATOR,
  WINDOWS_PATH_SEPARATOR_PATTERN,
} from '../constants/build.mjs';
import { HTTP_NOT_FOUND, HTTP_OK } from '../constants/http.mjs';
import { MISSING_PAGE_ROUTE, SERVED_AS_BUILT_FILES } from '../constants/site.mjs';
import { toList } from './lists.mjs';
import { isNonEmptyString } from './strings.mjs';

/**
 * A page or another file of the build to request on the deployed site.
 * @typedef {object} PageCheck
 * @property {string} file - File of the build, e.g. `projects.html` or `sitemap.xml`.
 * @property {string} route - Path to request, e.g. `/projects`.
 * @property {number} status - HTTP status the site must answer with.
 * @property {string} [mediaType] - Media type the site must send the file with, e.g.
 * `application/manifest+json`. Left out, any media type passes.
 */

/**
 * Tells whether a value is a page check that can be requested and reported: an object with a
 * file name, a route and an integer status.
 * @param {unknown} value - Value to check.
 * @returns {value is PageCheck} False for `null`, a value that is not an object, and an object
 * with a missing or empty file or route, or a status that is not an integer.
 * @example
 * isPageCheck({ file: 'index.html', route: '/', status: 200 }); // true
 * isPageCheck({ route: '/' }); // false
 */
export const isPageCheck = value => {
  const isObject = typeof value === 'object' && value !== null;
  if (!isObject) return false;

  const { file, route, status } = /** @type {Record<string, unknown>} */ (value);
  const hasFileAndRoute = isNonEmptyString(file) && isNonEmptyString(route);
  return hasFileAndRoute && Number.isInteger(status);
};

/**
 * Tells whether an entry of the build is the path of an HTML page.
 * @param {unknown} fileName - Entry of the build folder, e.g. `en/projects.html`.
 * @returns {boolean} False for another file and for a value that is not a string.
 */
const isHtmlFileName = fileName => typeof fileName === 'string' && HTML_FILE_PATTERN.test(fileName);

/**
 * Writes a path of the build with `/` separators, as Node.js lists them on every system but
 * Windows.
 * @param {string} fileName - Path relative to the build folder, e.g. `en\\projects.html`.
 * @returns {string} The same path with `/` separators, e.g. `en/projects.html`.
 */
const toPosixPath = fileName => fileName.replace(WINDOWS_PATH_SEPARATOR_PATTERN, PATH_SEPARATOR);

/**
 * A path of the build split by {@link splitBuildPath}.
 * @typedef {object} BuildPath
 * @property {string} folderRoute - Route of the folder of the file, without a trailing slash:
 * empty at the root of the build, e.g. `/en` for a file of `en/`.
 * @property {string} name - Name of the file, e.g. `projects.html`.
 */

/**
 * Splits a path of the build into the route of its folder and the name of its file.
 * @param {string} file - Path relative to the build folder, with `/` separators.
 * @returns {BuildPath} The route of the folder and the file name.
 * @example
 * splitBuildPath('en/projects.html'); // { folderRoute: '/en', name: 'projects.html' }
 * splitBuildPath('index.html'); // { folderRoute: '', name: 'index.html' }
 */
export const splitBuildPath = file => {
  const separatorIndex = file.lastIndexOf(PATH_SEPARATOR);
  const isAtRoot = separatorIndex === -1;
  return {
    folderRoute: isAtRoot ? '' : `${PATH_SEPARATOR}${file.slice(0, separatorIndex)}`,
    name: file.slice(separatorIndex + 1),
  };
};

/**
 * Lists the routes to check from the HTML files of the build, at its root and in its folders,
 * such as `en/`. Each page is served at its folder and its name without the extension, an
 * `index.html` at its folder (`/`, `/en/`), and an unknown path of its folder must get the
 * `404.html` of that folder with a 404 status.
 * @param {string[]} [fileNames] - Paths of the files of the build, relative to its folder, as
 * `readdirSync` lists them with `recursive`. Any value that is not an array counts as none.
 * @returns {PageCheck[]} One check per HTML file, other files are ignored.
 * @example
 * getPageChecks(['index.html', 'projects.html', '404.html', 'en/index.html', 'robots.txt']);
 * // [
 * //   { file: 'index.html', route: '/', status: 200 },
 * //   { file: 'projects.html', route: '/projects', status: 200 },
 * //   { file: '404.html', route: '/smoke-test-page-that-does-not-exist', status: 404 },
 * //   { file: 'en/index.html', route: '/en/', status: 200 },
 * // ]
 */
export const getPageChecks = fileNames =>
  toList(fileNames)
    .filter(isHtmlFileName)
    .map(toPosixPath)
    .map(file => {
      const { folderRoute, name } = splitBuildPath(file);

      const isNotFoundPage = name === NOT_FOUND_PAGE_FILE;
      if (isNotFoundPage) {
        return { file, route: `${folderRoute}${MISSING_PAGE_ROUTE}`, status: HTTP_NOT_FOUND };
      }

      const isHomePage = name === HOME_PAGE_FILE;
      const pageRoute = isHomePage
        ? HOME_PAGE_ROUTE
        : `${PATH_SEPARATOR}${name.replace(HTML_FILE_PATTERN, '')}`;
      return { file, route: `${folderRoute}${pageRoute}`, status: HTTP_OK };
    });

/**
 * Lists the files of the build, other than its pages, that the deployed site must serve unchanged
 * ({@link SERVED_AS_BUILT_FILES}), such as `sitemap.xml` at `/sitemap.xml`, and
 * `en/manifest.webmanifest` at `/en/manifest.webmanifest`, with the media type it must have.
 * @param {string[]} [fileNames] - Paths of the files of the build, relative to its folder, as
 * `readdirSync` lists them with `recursive`. Any value that is not an array counts as none.
 * @returns {PageCheck[]} One check per such file with a 200 status, in the order of
 * {@link SERVED_AS_BUILT_FILES}, then of the build. A file the build does not have, or has only in
 * a folder (`en/robots.txt`) when the site serves the one of its root only, gets none.
 * @example
 * getFileChecks(['index.html', 'robots.txt', 'en/manifest.webmanifest']);
 * // [
 * //   { file: 'robots.txt', route: '/robots.txt', status: 200 },
 * //   {
 * //     file: 'en/manifest.webmanifest',
 * //     route: '/en/manifest.webmanifest',
 * //     status: 200,
 * //     mediaType: 'application/manifest+json',
 * //   },
 * // ]
 */
export const getFileChecks = fileNames => {
  const buildFiles = toList(fileNames).filter(isNonEmptyString).map(toPosixPath);
  return SERVED_AS_BUILT_FILES.flatMap(({ name, isInEveryFolder = false, mediaType }) =>
    buildFiles
      .filter(file => {
        const { folderRoute, name: fileName } = splitBuildPath(file);
        const isServedFolder = folderRoute === '' || isInEveryFolder;
        return fileName === name && isServedFolder;
      })
      .map(file => ({
        file,
        route: `${PATH_SEPARATOR}${file}`,
        status: HTTP_OK,
        ...(mediaType ? { mediaType } : {}),
      })),
  );
};

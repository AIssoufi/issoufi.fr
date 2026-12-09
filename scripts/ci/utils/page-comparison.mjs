// @ts-check
import {
  CANONICAL_LINK_TAG_PATTERN,
  HREF_ATTRIBUTE_PATTERN,
  TITLE_TAG_PATTERN,
} from '../constants/html.mjs';
import { getMediaType } from './media-types.mjs';
import { isPageCheck } from './page-checks.mjs';
import { isNonEmptyString } from './strings.mjs';

/** @typedef {import('./page-checks.mjs').PageCheck} PageCheck */

/**
 * Title and canonical URL of an HTML page, read by {@link readPageHead}.
 * @typedef {object} PageHead
 * @property {string} title - Text of the title tag, trimmed. Empty when the page has none.
 * @property {string} canonical - URL of the canonical link. Empty when the page has none.
 */

/**
 * Reads the title and the canonical URL of an HTML page, whatever the line breaks in its tags.
 * @param {unknown} html - Content of the page.
 * @returns {PageHead} Empty strings for what the page does not have.
 * @example
 * readPageHead('<title> Projets </title><link href="https://issoufi.fr/" rel="canonical">');
 * // { title: 'Projets', canonical: 'https://issoufi.fr/' }
 */
export const readPageHead = html => {
  const text = typeof html === 'string' ? html : '';
  const title = text.match(TITLE_TAG_PATTERN)?.[1]?.trim() ?? '';
  const canonicalTag = text.match(CANONICAL_LINK_TAG_PATTERN)?.[0] ?? '';
  const canonical = canonicalTag.match(HREF_ATTRIBUTE_PATTERN)?.[1] ?? '';
  return { title, canonical };
};

/**
 * Parameters of {@link compareStatus}.
 * @typedef {object} CompareStatusParams
 * @property {PageCheck} check - Route that was requested and the status it must answer with.
 * @property {number} [status] - Status the site answered with. Missing or not an integer, it is
 * reported as unknown.
 */

/**
 * Compares the status the site answered a route with to the one expected.
 * @param {CompareStatusParams} params
 * @returns {string[]} A problem naming both statuses when they differ, none otherwise.
 */
const compareStatus = ({ check, status }) => {
  const hasExpectedStatus = status === check.status;
  if (hasExpectedStatus) return [];

  const servedStatus = Number.isInteger(status) ? status : 'unknown';
  return [`${check.route}: status ${servedStatus} instead of ${check.status}`];
};

/**
 * Parameters of {@link comparePage}.
 * @typedef {object} ComparePageParams
 * @property {PageCheck} [page] - Route to check and its expected status. A missing or malformed
 * page (see {@link isPageCheck}) is reported as a problem.
 * @property {number} [status] - Status the site answered with. Missing or not an integer, it is
 * reported as unknown.
 * @property {string} [servedHtml] - Content the site answered with. Missing counts as empty.
 * @property {string} [builtHtml] - Content of the file in the build. Missing counts as empty.
 */

/**
 * Compares the page the deployed site served for a route with the file of the build: same status
 * as expected, same title and same canonical URL.
 * @param {ComparePageParams} params
 * @returns {string[]} The problems found, empty when the page is served as built, and a single
 * problem when the page check is missing or malformed.
 * @example
 * comparePage({
 *   page: { file: 'projects.html', route: '/projects', status: 200 },
 *   status: 404,
 *   servedHtml: '<title>Projets</title>',
 *   builtHtml: '<title>Projets</title>',
 * }); // ['/projects: status 404 instead of 200']
 */
export const comparePage = ({ page, status, servedHtml, builtHtml }) => {
  if (!isPageCheck(page)) {
    return ['A page check without a file, a route or an integer status cannot be compared'];
  }

  const served = readPageHead(servedHtml);
  const built = readPageHead(builtHtml);
  const problems = compareStatus({ check: page, status });

  // Without a title in the build, an empty served title would pass the comparison
  if (!built.title) problems.push(`${page.route}: ${page.file} has no title in the build`);
  if (served.title !== built.title) {
    problems.push(`${page.route}: title "${served.title}" instead of "${built.title}"`);
  }
  if (served.canonical !== built.canonical) {
    problems.push(`${page.route}: canonical "${served.canonical}" instead of "${built.canonical}"`);
  }

  return problems;
};

/**
 * Parameters of {@link compareFile}.
 * @typedef {object} CompareFileParams
 * @property {PageCheck} [check] - File to check, from `getFileChecks` (`page-checks.mjs`), and its
 * expected status. A missing or malformed check (see {@link isPageCheck}) is reported as a problem.
 * @property {number} [status] - Status the site answered with. Missing or not an integer, it is
 * reported as unknown.
 * @property {string} [servedText] - Content the site answered with. Missing or not a string, it
 * counts as empty.
 * @property {string} [builtText] - Content of the file in the build. Missing or not a string, it
 * counts as empty.
 * @property {string | null} [contentType] - `Content-Type` header of the response, compared with
 * the media type of the check when it has one. Missing, it counts as no media type.
 */

/**
 * Compares a file that the deployed site served, such as `sitemap.xml`, with the file of the
 * build: same status as expected, the media type of the check when it has one, and the same
 * content, character for character.
 * @param {CompareFileParams} params
 * @returns {string[]} The problems found, empty when the file is served as built, and a single
 * problem when the file check is missing or malformed.
 * @example
 * compareFile({
 *   check: { file: 'robots.txt', route: '/robots.txt', status: 200 },
 *   status: 200,
 *   servedText: 'User-agent: *\n',
 *   builtText: 'User-agent: *\nSitemap: https://issoufi.fr/sitemap.xml\n',
 * }); // ['/robots.txt: content differs from robots.txt of the build']
 */
export const compareFile = ({ check, status, servedText, builtText, contentType }) => {
  if (!isPageCheck(check)) {
    return ['A file check without a file, a route or an integer status cannot be compared'];
  }

  const served = typeof servedText === 'string' ? servedText : '';
  const built = typeof builtText === 'string' ? builtText : '';
  const problems = compareStatus({ check, status });

  const servedMediaType = getMediaType(contentType);
  const hasWrongMediaType =
    isNonEmptyString(check.mediaType) && servedMediaType !== check.mediaType;
  if (hasWrongMediaType) {
    const servedAs = servedMediaType || 'no media type';
    problems.push(`${check.route}: served as ${servedAs} instead of ${check.mediaType}`);
  }

  // Without content in the build, an empty served file would pass the comparison
  const isEmptyInBuild = built === '';
  if (isEmptyInBuild) {
    problems.push(`${check.route}: ${check.file} is empty in the build`);
  } else if (served !== built) {
    problems.push(`${check.route}: content differs from ${check.file} of the build`);
  }

  return problems;
};

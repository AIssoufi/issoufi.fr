// @ts-check
import { SITE_URL } from '../constants/site.mjs';
import { toList } from './lists.mjs';
import { isPageCheck } from './page-checks.mjs';

/** @typedef {import('./page-checks.mjs').PageCheck} PageCheck */

/**
 * Reads the site to smoke-test from the argument of the command: the production site,
 * {@link SITE_URL}, when the command has none. Only a missing argument falls back to production:
 * an empty one, such as an unset deployment URL, stays empty, so that the smoke test fails rather
 * than checking production in place of a preview.
 * @param {unknown} argument - First argument of the command, `undefined` when there is none.
 * @returns {string} The argument as given, {@link SITE_URL} when it is missing, or `''` when it is
 * not a string.
 * @example
 * resolveSiteUrl(undefined); // 'https://issoufi.fr/'
 * resolveSiteUrl('https://develop.issoufi-fr.pages.dev'); // 'https://develop.issoufi-fr.pages.dev'
 * resolveSiteUrl(''); // ''
 */
export const resolveSiteUrl = argument => {
  if (argument === undefined) return SITE_URL;
  return typeof argument === 'string' ? argument : '';
};

/**
 * Parameters of {@link renderSmokeTestReport}.
 * @typedef {object} RenderSmokeTestReportParams
 * @property {string} [siteUrl] - Site that was checked, e.g. `https://issoufi.fr`. Missing or not
 * a string, it is left empty.
 * @property {PageCheck[]} [pages] - Pages and files requested on the site, from `getPageChecks`
 * and `getFileChecks` (`page-checks.mjs`). Any value that is not an array counts as none.
 * @property {string[]} [problems] - Problems found on those pages and files, from `comparePage`
 * and `compareFile` (`page-comparison.mjs`). Any value that is not an array counts as none.
 */

/**
 * Writes the result of the smoke test as Markdown, for the job summary: the routes the site
 * serves as built, or the problems found. Checking no page at all is reported as a failure, not
 * as a success. Entries that are not page checks (see {@link isPageCheck}), and problems that are
 * not text, are left out.
 * @param {RenderSmokeTestReportParams} params
 * @returns {string} The Markdown report.
 * @example
 * renderSmokeTestReport({
 *   siteUrl: 'https://issoufi.fr',
 *   pages: [{ file: 'index.html', route: '/', status: 200 }],
 * }); // '## Smoke test\n\n✅ https://issoufi.fr serves `/` (200) as built.\n'
 */
export const renderSmokeTestReport = ({ siteUrl, pages, problems }) => {
  const site = typeof siteUrl === 'string' ? siteUrl : '';
  const listedProblems = toList(problems).filter(problem => typeof problem === 'string');
  const listedPages = toList(pages).filter(isPageCheck);

  const hasProblems = listedProblems.length > 0;
  if (hasProblems) {
    const list = listedProblems.map(problem => `- ${problem}`).join('\n');
    return `## Smoke test\n\n❌ ${site}:\n\n${list}\n`;
  }

  const hasPages = listedPages.length > 0;
  if (!hasPages) return `## Smoke test\n\n❌ ${site}: no page of the build was checked.\n`;

  const routes = listedPages.map(({ route, status }) => `\`${route}\` (${status})`).join(', ');
  return `## Smoke test\n\n✅ ${site} serves ${routes} as built.\n`;
};

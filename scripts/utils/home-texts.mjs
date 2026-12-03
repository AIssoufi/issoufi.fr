// @ts-check
import { HERO_TECHNOLOGIES, LOGO_TEXT, PAGE_TITLE_SEPARATOR } from './constants.mjs';

/**
 * Texts of the home page, which the link preview image and the CV write.
 * @typedef {object} HomeTexts
 * @property {string} logo - Logo of the header.
 * @property {string} name - Name of the site's author, which the job title follows.
 * @property {string} jobTitle - Job title, the largest text of the home page.
 * @property {string[]} stack - Technologies under the job title, in order, as on the home page.
 * @property {string} subtitle - Line under them.
 * @property {string} site - Domain of the site.
 */

/**
 * Reads a text of the translations, so a missing or misspelled key gives an empty text that
 * {@link findMissingTexts} reports, instead of a crash.
 * @param {unknown} value - Translation to read.
 * @returns {string} The translation, or `''` when it is not a string.
 */
const toText = value => (typeof value === 'string' ? value : '');

/**
 * Parameters of {@link getAuthorName}.
 * @typedef {object} GetAuthorNameParams
 * @property {unknown} pageTitle - Title of the home page, `meta.home.title` of the translations,
 * e.g. `ADAM Issoufi - Développeur Fullstack`.
 * @property {unknown} jobTitle - Job title that ends it, `home.title1` of the translations.
 */

/**
 * Reads the name of the site's author in the title of the home page, which is the name followed
 * by the job title.
 * @param {GetAuthorNameParams} params
 * @returns {string} The name, or `''` when the title does not end with the job title, or when
 * either is not a string.
 * @example
 * getAuthorName({ pageTitle: 'ADAM Issoufi - Développeur', jobTitle: 'Développeur' });
 * // 'ADAM Issoufi'
 */
export const getAuthorName = ({ pageTitle, jobTitle }) => {
  const title = toText(pageTitle);
  const titleEnd = `${PAGE_TITLE_SEPARATOR}${toText(jobTitle)}`;
  const isNameThenJobTitle = toText(jobTitle) !== '' && title.endsWith(titleEnd);
  return isNameThenJobTitle ? title.slice(0, -titleEnd.length).trim() : '';
};

/**
 * Reads the domain of the site in its URL.
 * @param {unknown} siteUrl - Origin of the site, `SITE_URL` of `src/utils/pages.ts`.
 * @returns {string} The domain, e.g. `issoufi.fr`, or `''` when the value is not a URL.
 */
const getSiteDomain = siteUrl =>
  URL.canParse(toText(siteUrl)) ? new URL(toText(siteUrl)).host : '';

/**
 * Parameters of {@link getHomeTexts}.
 * @typedef {object} GetHomeTextsParams
 * @property {any} translations - Translations of one language, e.g. `fr` of
 * `src/i18n/fr.ts` or `en` of `src/i18n/en.ts`.
 * @property {unknown} siteUrl - Origin of the site, `SITE_URL` of `src/utils/pages.ts`.
 */

/**
 * Gathers the texts of the home page from the translations of one language, so that a page
 * rendered by a script says what the home page says in that language.
 * @param {GetHomeTextsParams} params
 * @returns {HomeTexts} The texts, empty where a translation is missing.
 * @example
 * getHomeTexts({ translations: fr, siteUrl: SITE_URL }).jobTitle;
 * // 'Développeur Fullstack'
 * getHomeTexts({ translations: en, siteUrl: SITE_URL }).stack;
 * // ['Node.js', 'TypeScript', 'React']
 */
export const getHomeTexts = ({ translations, siteUrl }) => {
  const home = translations?.home;
  const jobTitle = toText(home?.title1);

  return {
    logo: LOGO_TEXT,
    name: getAuthorName({ pageTitle: translations?.meta?.home?.title, jobTitle }),
    jobTitle,
    stack: [...HERO_TECHNOLOGIES],
    subtitle: toText(home?.subtitle),
    site: getSiteDomain(siteUrl),
  };
};

/**
 * Tells whether a text would leave a hole in a page: empty or made of spaces only.
 * @param {string} text - Text to check.
 * @returns {boolean} True for `''` and `'  '`.
 */
const isBlank = text => text.trim() === '';

/**
 * Lists the texts of the home page that are empty or blank, so a script stops instead of writing
 * a page with a hole.
 * @param {HomeTexts} texts - Texts from {@link getHomeTexts}.
 * @returns {string[]} The names of the empty texts, e.g. `['subtitle']`, and `stack` when the
 * list of technologies is empty or one of them is. Empty when every text is there.
 */
export const findMissingTexts = texts => {
  const { stack, ...singleTexts } = texts;
  const missingTexts = Object.entries(singleTexts)
    .filter(([, text]) => isBlank(text))
    .map(([name]) => name);
  const isStackIncomplete = stack.length === 0 || stack.some(isBlank);
  return isStackIncomplete ? [...missingTexts, 'stack'] : missingTexts;
};

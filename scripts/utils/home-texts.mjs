// @ts-check
import { IDENTITY_TECHNOLOGIES } from './constants.mjs';

/**
 * Texts of the identity of the home page, which the link preview image and the CV write.
 * @typedef {object} HomeTexts
 * @property {string} location - City of the site owner, in the badge above the name.
 * @property {string} name - Name of the site owner, as the titles of the pages write it
 * (`meta.ownerName` of the translations), e.g. `ADAM Issoufi`.
 * @property {string} jobTitle - Job title, with the `<accent>` tags of its translation around the
 * words in the accent color, e.g. `Développeur fullstack <accent>senior</accent>`.
 * @property {string[]} stack - Main technologies under the job title, in order, as on the site.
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
 * Gathers the texts of the identity of the home page from the translations of one language, so
 * that a page rendered by a script says what the site says in that language.
 * @param {GetHomeTextsParams} params
 * @returns {HomeTexts} The texts, empty where a translation is missing.
 * @example
 * getHomeTexts({ translations: fr, siteUrl: SITE_URL }).jobTitle;
 * // 'Développeur fullstack <accent>senior</accent>'
 * getHomeTexts({ translations: en, siteUrl: SITE_URL }).stack;
 * // ['Node.js', 'TypeScript', 'React']
 */
export const getHomeTexts = ({ translations, siteUrl }) => {
  const identity = translations?.identity;

  return {
    location: toText(identity?.location),
    name: toText(translations?.meta?.ownerName),
    jobTitle: toText(identity?.title),
    stack: [...IDENTITY_TECHNOLOGIES],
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
 * Lists the texts of the identity that are empty or blank, so a script stops instead of writing
 * a page with a hole.
 * @param {HomeTexts} texts - Texts from {@link getHomeTexts}.
 * @returns {string[]} The names of the empty texts, e.g. `['location']`, and `stack` when the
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

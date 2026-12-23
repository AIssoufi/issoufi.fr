// @ts-check
import { SKILLS_SEPARATOR } from '../constants.mjs';
import { INTEREST_PLACEHOLDER, YEARS_PLACEHOLDER } from './constants.mjs';
import { isEntry, isFilled, toEntries, toText, toTexts } from './data.mjs';

/** @typedef {import('./types.mjs').CvProfile} CvProfile */
/** @typedef {import('./types.mjs').CvSkillGroup} CvSkillGroup */
/** @typedef {import('./types.mjs').CvSpokenLanguage} CvSpokenLanguage */

/**
 * Parameters of {@link writeYears}.
 * @typedef {object} WriteYearsParams
 * @property {number} years - Years of experience of the author.
 * @property {unknown} numberWords - `numberWords` of `scripts/cv/.data/cv.json` in one language:
 * each number as a word, keyed by its digits.
 */

/**
 * Writes the years of experience in words, as a CV writes a small number in a sentence.
 * @param {WriteYearsParams} params
 * @returns {string} The word of the number, or its digits when the data has no word for it, so
 * that a later year never leaves a gap in the profile.
 * @example
 * writeYears({ years: 8, numberWords: { 8: 'huit' } }); // 'huit'
 * writeYears({ years: 21, numberWords: { 8: 'huit' } }); // '21'
 */
const writeYears = ({ years, numberWords }) => {
  const digits = String(years);
  const word = isEntry(numberWords) ? toText(numberWords[digits]) : '';
  return isFilled(word) ? word : digits;
};

/**
 * Parameters of {@link buildProfile}.
 * @typedef {object} BuildProfileParams
 * @property {Record<string, any>} texts - Texts of the data of the CV in the language.
 * @property {number} years - Years of experience of the author, from `getYearsOfExperience`
 * (`src/utils/career.ts`), which the summary writes in place of `{years}`.
 * @property {string} interest - Sentence of the home page on the jobs that interest the author,
 * which the summary writes in place of `{interest}`.
 */

/**
 * Reads the profile that opens the CV: the role, the scope, the practice and the skills of its
 * author, one short paragraph each, with the years of experience written in words and the
 * sentence of the home page on the jobs that interest them.
 * @param {BuildProfileParams} params
 * @returns {CvProfile} The profile, with an empty title and no paragraph where the data lacks
 * them. A paragraph that a missing sentence leaves blank is left out.
 * @example
 * const texts = {
 *   profileTitle: 'Profil',
 *   summary: ['{years} ans.', '{interest}'],
 *   numberWords: { 8: 'huit' },
 * };
 * buildProfile({ texts, years: 8, interest: 'Des postes fullstack.' });
 * // { title: 'Profil', paragraphs: ['huit ans.', 'Des postes fullstack.'] }
 */
export const buildProfile = ({ texts, years, interest }) => {
  const yearsText = writeYears({ years, numberWords: texts.numberWords });
  return {
    title: toText(texts.profileTitle),
    paragraphs: toTexts(texts.summary)
      .map(paragraph =>
        paragraph
          .replaceAll(YEARS_PLACEHOLDER, yearsText)
          .replaceAll(INTEREST_PLACEHOLDER, () => toText(interest)),
      )
      .filter(isFilled),
  };
};

/**
 * Parameters of {@link joinAsSentence}.
 * @typedef {object} JoinAsSentenceParams
 * @property {unknown} items - Texts to join, in order.
 * @property {string} conjunction - What joins the last two, with its spaces, e.g. " et ".
 */

/**
 * Joins texts as a sentence writes a list: commas between them, the conjunction before the last.
 * @param {JoinAsSentenceParams} params
 * @returns {string} The sentence, `''` when `items` is not a list or holds no text.
 * @example
 * joinAsSentence({ items: ['Node.js', 'TypeScript', 'React'], conjunction: ' et ' });
 * // 'Node.js, TypeScript et React'
 */
export const joinAsSentence = ({ items, conjunction }) => {
  const texts = toTexts(items);
  const isSingle = texts.length <= 1;
  if (isSingle) return texts.join('');
  return `${texts.slice(0, -1).join(SKILLS_SEPARATOR)}${conjunction}${texts.at(-1)}`;
};

/**
 * Reads the languages that the author speaks, each with its level.
 * @param {unknown} spokenLanguages - `spokenLanguages` of `scripts/cv/.data/cv.json` in one
 * language, each with its `language` and its `level`.
 * @returns {CvSpokenLanguage[]} The languages that have a name, in order, none when
 * `spokenLanguages` is not a list.
 */
export const buildSpokenLanguages = spokenLanguages =>
  toEntries(spokenLanguages)
    .map(({ language, level }) => ({ language: toText(language), level: toText(level) }))
    .filter(({ language }) => isFilled(language));

/**
 * Tells whether a group of skills can be written: it has a category and a skill.
 * @param {CvSkillGroup} group - Group to check.
 * @returns {boolean} False when its category is empty or it has no skill.
 */
const isCompleteGroup = ({ category, items }) => isFilled(category) && items.length > 0;

/**
 * Reads the skills of the CV, grouped by category, each skill written as the job descriptions
 * write it, so a recruiter and a screening tool find the terms they search.
 * @param {unknown} skills - `skills` of `scripts/cv/.data/cv.json` in one language, each group
 * with its `category` and its `items`.
 * @returns {CvSkillGroup[]} The groups that have a category and a skill, in order, none when
 * `skills` is not a list.
 * @example
 * buildSkillGroups([{ category: 'Front-end', items: ['React.js', ''] }]);
 * // [{ category: 'Front-end', items: ['React.js'] }]
 */
export const buildSkillGroups = skills =>
  toEntries(skills)
    .map(({ category, items }) => ({ category: toText(category), items: toTexts(items) }))
    .filter(isCompleteGroup);

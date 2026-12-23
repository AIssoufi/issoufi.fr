// @ts-check
import { PAGE_TITLE_SEPARATOR } from '../../utils/constants.mjs';
import { EMAIL_PATTERN, LANGUAGE_CODE_PATTERN, MAILTO_PREFIX } from './constants.mjs';
import { isEntry, isFilled, toEntries, toText, toTexts } from './data.mjs';
import { toLinkText, toLinkUrl } from './links.mjs';
import { buildProfile, buildSkillGroups, buildSpokenLanguages } from './profile.mjs';

/** @typedef {import('./types.mjs').CvContent} CvContent */
/** @typedef {import('./types.mjs').CvDegree} CvDegree */
/** @typedef {import('./types.mjs').CvExperience} CvExperience */
/** @typedef {import('./types.mjs').CvLink} CvLink */
/** @typedef {import('./types.mjs').CvRole} CvRole */
/** @typedef {import('./types.mjs').CvTextSegment} CvTextSegment */
/** @typedef {import('./types.mjs').HomeTexts} HomeTexts */
/** @typedef {import('./types.mjs').Translate} Translate */

/**
 * Reads a language code of the data, so that a misspelled one never gives a wrong `lang`.
 * @param {unknown} value - Value to read, e.g. the `titleLanguage` of a role.
 * @returns {string} The code, or `''` when it is not one, as `'english'` or `42`.
 */
const toLanguageCode = value => {
  const code = toText(value);
  return LANGUAGE_CODE_PATTERN.test(code) ? code : '';
};

/**
 * Parameters of {@link translateSegments}.
 * @typedef {object} TranslateSegmentsParams
 * @property {Translate} translate - Translates a key in the language of the CV.
 * @property {unknown} segments - Pieces of a paragraph of `.data/experiences.json`, each with
 * its `key` and `isStrong`.
 */

/**
 * Translates the pieces of a paragraph, leaving out those without translation.
 * @param {TranslateSegmentsParams} params
 * @returns {CvTextSegment[]} The pieces, in order, none when `segments` is not a list.
 */
const translateSegments = ({ translate, segments }) =>
  toEntries(segments)
    .map(({ key, isStrong }) => ({ text: translate(key), isStrong: isStrong === true }))
    .filter(({ text }) => isFilled(text));

/**
 * Parameters of {@link translateTexts}.
 * @typedef {object} TranslateTextsParams
 * @property {Translate} translate - Translates a key in the language of the CV.
 * @property {unknown} keys - Translation keys, e.g. the bullet points of a role.
 */

/**
 * Translates a list of keys, leaving out those without translation.
 * @param {TranslateTextsParams} params
 * @returns {string[]} The texts, in order, none when `keys` is not a list.
 */
const translateTexts = ({ translate, keys }) =>
  (Array.isArray(keys) ? keys : []).map(key => translate(key)).filter(isFilled);

/**
 * Parameters of {@link buildProjectBullet}.
 * @typedef {object} BuildProjectBulletParams
 * @property {Translate} translate - Translates a key in the language of the CV.
 * @property {Record<string, any>} project - Project of a role of `.data/experiences.json`.
 * @property {string} labelSeparator - What separates the name of the project from its
 * description, e.g. the no-break space, the colon and the space of French.
 */

/**
 * Writes a project as a bullet point of its role: its name in bold, then its description. The CV
 * leaves out its status badge, its bullet points and its technologies, which the site shows, so
 * that it fits on one page.
 * @param {BuildProjectBulletParams} params
 * @returns {CvTextSegment[]} The pieces of the bullet point: the description alone when the
 * project has no name, the name alone when it has no description.
 * @example
 * buildProjectBullet({ translate, project, labelSeparator: ' : ' });
 * // [{ text: 'Eurovent Certita Certification', isStrong: true }, { text: ' : ', isStrong: false },
 * //  { text: 'Dans une équipe de sept ingénieurs…', isStrong: false }]
 */
const buildProjectBullet = ({ translate, project, labelSeparator }) => {
  const title = translate(project.titleKey);
  const description = translateSegments({ translate, segments: project.description });
  const hasTitle = isFilled(title);
  const hasBoth = hasTitle && description.length > 0;

  if (!hasTitle) return description;
  if (!hasBoth) return [{ text: title, isStrong: true }];
  return [
    { text: title, isStrong: true },
    { text: labelSeparator, isStrong: false },
    ...description,
  ];
};

/**
 * Parameters of {@link buildRole}.
 * @typedef {object} BuildRoleParams
 * @property {Translate} translate - Translates a key in the language of the CV.
 * @property {Record<string, any>} role - Role of `.data/experiences.json`.
 * @property {string} labelSeparator - What separates the name of a project from its description.
 */

/**
 * Translates a role: its title, its period, its introduction, its bullet points, then one bullet
 * point per project, and its technologies.
 * @param {BuildRoleParams} params
 * @returns {CvRole} The role, as the CV writes it.
 */
const buildRole = ({ translate, role, labelSeparator }) => {
  const bullets = translateTexts({ translate, keys: role.bulletKeys }).map(text => [
    { text, isStrong: false },
  ]);
  const projectBullets = toEntries(role.projects)
    .map(project => buildProjectBullet({ translate, project, labelSeparator }))
    .filter(segments => segments.length > 0);

  return {
    title: translate(role.titleKey),
    titleLanguage: toLanguageCode(role.titleLanguage),
    start: translate(role.startKey),
    end: translate(role.endKey),
    intro: translateSegments({ translate, segments: role.intro }),
    bullets: [...bullets, ...projectBullets],
    technologies: toTexts(role.technologies),
  };
};

/**
 * Tells whether the CV writes a company of the Experiences page.
 * @param {Record<string, any>} experience - Company of `.data/experiences.json`.
 * @returns {boolean} False for a company marked `cvHidden`, which the page shows alone.
 */
const isOnCv = experience => experience.cvHidden !== true;

/**
 * Parameters of {@link buildExperiences}.
 * @typedef {object} BuildExperiencesParams
 * @property {Translate} translate - Translates a key in the language of the CV.
 * @property {unknown} experiences - Companies of
 * `src/pages/Home/Experiences/.data/experiences.json`.
 * @property {string} [labelSeparator] - What separates the name of a project from its
 * description.
 * @default ': '
 */

/**
 * Translates the experiences of the Experiences page, so the CV lists the same companies, roles
 * and technologies, in the same order, but the companies marked `cvHidden`.
 * @param {BuildExperiencesParams} params
 * @returns {CvExperience[]} The companies, none when `experiences` is not a list.
 */
export const buildExperiences = ({ translate, experiences, labelSeparator = ': ' }) =>
  toEntries(experiences)
    .filter(isOnCv)
    .map(experience => ({
      company: translate(experience.nameKey),
      roles: toEntries(experience.roles).map(role =>
        buildRole({ translate, role, labelSeparator }),
      ),
    }));

/**
 * Turns the degrees of the data of the CV into entries.
 * @param {unknown} education - Degrees of `scripts/cv/.data/cv.json` in one language.
 * @returns {CvDegree[]} The degrees that have a name, none when `education` is not a list.
 */
const buildDegrees = education =>
  toEntries(education)
    .map(({ degree, period, school }) => ({
      degree: toText(degree),
      period: toText(period),
      school: toText(school),
    }))
    .filter(({ degree }) => isFilled(degree));

/**
 * Parameters of {@link buildContacts}.
 * @typedef {object} BuildContactsParams
 * @property {Record<string, any>} contact - Contact details shared by every language, `contact`
 * of `scripts/cv/.data/cv.json`.
 * @property {Record<string, any>} texts - Texts of the data of the CV in the language.
 */

/**
 * Lists the contact details of the header: email and city, each with its icon.
 * @param {BuildContactsParams} params
 * @returns {CvLink[]} The details whose text is filled, in that order, the email address as a link.
 */
const buildContacts = ({ contact, texts }) => {
  const email = toText(contact.email);
  const isEmailAddress = EMAIL_PATTERN.test(email);

  /** @type {CvLink[]} */
  const contacts = [
    { text: email, url: isEmailAddress ? `${MAILTO_PREFIX}${email}` : '', icon: 'email' },
    { text: toText(texts.location), url: '', icon: 'location' },
  ];
  return contacts.filter(({ text }) => isFilled(text));
};

/**
 * Parameters of {@link buildProfiles}.
 * @typedef {object} BuildProfilesParams
 * @property {string} siteUrl - URL of the home page of the site in the language.
 * @property {string} siteDomain - Domain of the site, written for that link.
 * @property {unknown} linkedInUrl - LinkedIn profile of the site owner.
 */

/**
 * Lists the links of the header to the site and the LinkedIn profile of its owner, each with its
 * icon. The CV leaves out the GitHub profile, to keep its header on one line.
 * @param {BuildProfilesParams} params
 * @returns {CvLink[]} The links whose text is filled, in that order.
 */
const buildProfiles = ({ siteUrl, siteDomain, linkedInUrl }) => {
  /** @type {CvLink[]} */
  const profiles = [
    { text: siteDomain, url: toLinkUrl(siteUrl), icon: 'site' },
    { text: toLinkText(linkedInUrl), url: toLinkUrl(linkedInUrl), icon: 'linkedin' },
  ];
  return profiles.filter(({ text }) => isFilled(text));
};

/**
 * Parameters of {@link buildCvContent}.
 * @typedef {object} BuildCvContentParams
 * @property {string} language - Code of the language of the CV, e.g. `fr`.
 * @property {Translate} translate - Translates a key of the site in that language, falling back
 * to French as the site does.
 * @property {HomeTexts} homeTexts - Texts of the home page in that language, from
 * `getHomeTexts`.
 * @property {any} cvData - Data of the CV, `scripts/cv/.data/cv.json`.
 * @property {unknown} experiences - Companies of
 * `src/pages/Home/Experiences/.data/experiences.json`.
 * @property {string} siteUrl - URL of the home page of the site in that language.
 * @property {unknown} linkedInUrl - LinkedIn profile of the site owner.
 * @property {number} years - Years of experience of the author, from `getYearsOfExperience`
 * (`src/utils/career.ts`), which the profile writes.
 */

/**
 * Gathers everything the CV of one language writes: from the home page, the name, the
 * technologies and the sentence on the jobs that interest its owner; the contact details and the
 * links to the site and to the LinkedIn profile of its owner; the experiences of the Experiences
 * page; and the job title, the profile, the skills, the education and the spoken languages of the
 * data of the CV, which the site does not show, with the subject and the keywords that its
 * document information gives.
 * @param {BuildCvContentParams} params
 * @returns {CvContent} The content, with empty texts where the data or a translation lacks one.
 * @example
 * buildCvContent({ language: 'en', translate, homeTexts, cvData, … }).experiences.title;
 * // 'Experience'
 */
export const buildCvContent = ({
  language,
  translate,
  homeTexts,
  cvData,
  experiences,
  siteUrl,
  linkedInUrl,
  years,
}) => {
  const texts = isEntry(cvData?.languages?.[language]) ? cvData.languages[language] : {};
  const contact = isEntry(cvData?.contact) ? cvData.contact : {};
  const documentName = translate('cv.documentName');
  // The words of the job title of the home page, in the title case of a CV, which a spec checks
  const jobTitle = toText(texts.jobTitle);
  const labelSeparator = toText(texts.labelSeparator);

  return {
    language,
    title: [documentName, homeTexts.name, jobTitle].filter(isFilled).join(PAGE_TITLE_SEPARATOR),
    subject: toText(texts.subject),
    keywords: toTexts(texts.keywords),
    labelSeparator,
    conjunction: toText(texts.conjunction),
    name: homeTexts.name,
    jobTitle,
    stack: homeTexts.stack,
    contacts: buildContacts({ contact, texts }),
    profiles: buildProfiles({ siteUrl, siteDomain: homeTexts.site, linkedInUrl }),
    profile: buildProfile({ texts, years, interest: translate('identity.interest') }),
    experiences: {
      title: translate('exp.pageTitle'),
      items: buildExperiences({ translate, experiences, labelSeparator }),
    },
    skills: { title: toText(texts.skillsTitle), items: buildSkillGroups(texts.skills) },
    education: { title: toText(texts.educationTitle), items: buildDegrees(texts.education) },
    spokenLanguages: {
      title: toText(texts.languagesTitle),
      items: buildSpokenLanguages(texts.spokenLanguages),
    },
  };
};

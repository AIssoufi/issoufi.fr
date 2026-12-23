// @ts-check
// Types of the content of the CV, shared by its helpers.

/** @typedef {import('../../utils/home-texts.mjs').HomeTexts} HomeTexts */

/**
 * Translates a key of the JSON data in the language of the CV.
 * @typedef {(key: unknown) => string} Translate
 */

/**
 * A piece of a paragraph of the CV.
 * @typedef {object} CvTextSegment
 * @property {string} text - Text of the piece.
 * @property {boolean} isStrong - Whether it is in bold, as a client name.
 */

/**
 * One job at a company.
 * @typedef {object} CvRole
 * @property {string} title - Job title.
 * @property {string} titleLanguage - Language of the title when every translation writes it in
 * one, e.g. `en` for a title that the French CV keeps in English, so that a screen reader reads it
 * in that language; `''` otherwise.
 * @property {string} start - Start of the job, e.g. "juin 2021".
 * @property {string} end - End of the job, or "Aujourd’hui".
 * @property {CvTextSegment[]} intro - Introduction of the role, piece by piece.
 * @property {CvTextSegment[][]} bullets - Bullet points under the introduction, each piece by
 * piece: the bullet points of the role, then one per project, its name in bold before its
 * description, e.g. "**Eurovent Certita Certification** : …".
 * @property {string[]} technologies - Technologies of the role.
 */

/**
 * One company of the experiences, with its roles, most recent first.
 * @typedef {object} CvExperience
 * @property {string} company - Name of the company.
 * @property {CvRole[]} roles - Roles at the company.
 */

/**
 * Name of an icon of the contact details, a key of `CV_ICON_FILES`.
 * @typedef {keyof typeof import('../constants.mjs').CV_ICON_FILES} CvIconName
 */

/**
 * A contact detail of the header, or a link to the site or a profile of its owner.
 * @typedef {object} CvLink
 * @property {string} text - Text written on the CV.
 * @property {string} url - URL it opens, `''` for a text that is not a link, such as a city.
 * @property {CvIconName} icon - Icon written before the text, which shows what it is.
 */

/**
 * The profile that opens the CV.
 * @typedef {object} CvProfile
 * @property {string} title - Title of the section, e.g. "Profil".
 * @property {string[]} paragraphs - Role, jobs that interest the author, scope, practice and
 * skills, one short paragraph each, the years of experience written in words.
 */

/**
 * Skills of one category.
 * @typedef {object} CvSkillGroup
 * @property {string} category - Name of the category, e.g. "Front-end".
 * @property {string[]} items - Skills, as the job descriptions write them, e.g. "React.js".
 */

/**
 * A degree of the education.
 * @typedef {object} CvDegree
 * @property {string} degree - Name of the degree.
 * @property {string} period - Years of study, e.g. "2016 – 2019".
 * @property {string} school - School or university.
 */

/**
 * A language that the author speaks.
 * @typedef {object} CvSpokenLanguage
 * @property {string} language - Name of the language, e.g. "Anglais".
 * @property {string} level - How well the author speaks it, e.g. "intermédiaire", `''` without
 * one.
 */

/**
 * A section of the CV that lists texts or entries under a title.
 * @template Item
 * @typedef {object} CvSection
 * @property {string} title - Title of the section.
 * @property {Item[]} items - Its entries, in order.
 */

/**
 * Everything the CV writes, in one language.
 * @typedef {object} CvContent
 * @property {string} language - Code of the language, e.g. `fr`.
 * @property {string} title - Title of the document, e.g.
 * "CV - Issoufi ADAM - Développeur Fullstack Senior".
 * @property {string} subject - Subject of the document, in its information: the role and what
 * sets its author apart, which PDF readers show and recruiting tools index.
 * @property {string[]} keywords - Keywords of the document, in its information: terms that the
 * CV writes and that recruiting tools search, e.g. `React`.
 * @property {string} labelSeparator - What separates a label from the text it introduces, e.g.
 * the no-break space, the colon and the space of French.
 * @property {string} conjunction - What joins the last two items of a list written as a
 * sentence, with its spaces, e.g. " et ".
 * @property {string} name - Name of the site's author.
 * @property {string} jobTitle - Job title, from the data of the CV: the words of the one of the
 * home page, in title case.
 * @property {string[]} stack - Technologies under the job title of the home page, in order,
 * which the CV writes after the job title on its line, as a sentence joined with the
 * conjunction. The CV leaves out the line under them, which lists the kinds of projects of a
 * freelancer.
 * @property {CvLink[]} contacts - Contact details, links or not: email and city.
 * @property {CvLink[]} profiles - Links to the site and the LinkedIn profile of its owner, after
 * the contact details on their line.
 * @property {CvProfile} profile - Profile that opens the CV, from the data of the CV.
 * @property {CvSection<CvExperience>} experiences - Experiences of the Experiences page, but
 * the companies that it marks `cvHidden`.
 * @property {CvSection<CvSkillGroup>} skills - Skills by category, from the data of the CV.
 * @property {CvSection<CvDegree>} education - Degrees, from the data of the CV.
 * @property {CvSection<CvSpokenLanguage>} spokenLanguages - Languages that the author speaks,
 * from the data of the CV.
 */

export {};

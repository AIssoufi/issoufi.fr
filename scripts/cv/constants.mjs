// @ts-check

/**
 * Largest size of each CV, in bytes. In October 2026, the French CV weighed 76.2 kB and the
 * English one 75.4 kB, down from 274.9 kB for the CV exported from Figma.
 */
export const CV_MAX_BYTES = 500_000;

/**
 * Most pages of each CV: one, as the layout of the site owner draws it, which a recruiter reads
 * at a glance.
 */
export const CV_MAX_PAGES = 1;

/**
 * Arguments of the Chromium that prints the CVs. On Linux, it rounds the width of each letter to a
 * whole pixel by default (font hinting): the lines get wider than on macOS, and pdf.js then reads
 * the spaced letters of a section title as words of their own, "P R O FIL".
 */
export const CV_BROWSER_ARGS = ['--font-render-hinting=none'];

/** Paper format of the CV, as Playwright's `page.pdf()` names it. */
export const CV_PAPER_FORMAT = 'A4';

/**
 * Data of the CV that the site does not show: the contact details, the skills and the education,
 * relative to the project root. The site owner keeps it up to date.
 */
const CV_DATA_MODULE = '/scripts/cv/.data/cv.json';

/**
 * Fingerprint of the content of the CV of each language, which `pnpm cv` writes with the PDFs,
 * relative to the project root: `scripts/cv/cvs.spec.js` fails once the content of the site no
 * longer gives the same one, as when an experience changes, until the CVs are generated again.
 */
export const CV_FINGERPRINTS_FILE = 'scripts/cv/fingerprints.json';

/** Hash function of the fingerprints, as `node:crypto` names it. */
export const FINGERPRINT_ALGORITHM = 'sha256';

/**
 * Modules of the site read by the script through Vite (`loadSiteModules`), with the translations
 * of `TRANSLATION_MODULES` (`scripts/utils/constants.mjs`): the design tokens, the origin and the
 * URLs of the site, the default language, the helper that translates the keys of the JSON data,
 * the URL of the CV of each language, the LinkedIn profile and the years of experience of the
 * author, which the profile writes. Paths are relative to the project root.
 */
export const SOURCE_MODULES = {
  theme: '/src/theme/theme.ts',
  pages: '/src/utils/pages.ts',
  i18nConstants: '/src/i18n/constants.ts',
  i18nUtils: '/src/i18n/utils.ts',
  cvLink: '/src/constants/cv.ts',
  profiles: '/src/constants/profiles.ts',
  career: '/src/utils/career.ts',
};

/**
 * JSON data read through Vite like {@link SOURCE_MODULES}: the experiences of the Experiences
 * page and the data of the CV ({@link CV_DATA_MODULE}).
 */
export const DATA_MODULES = {
  experiences: '/src/pages/Home/Experiences/.data/experiences.json',
  cv: CV_DATA_MODULE,
};

/**
 * Folder of the font files of the CV, relative to the project root: static instances of the body
 * font of the site, with their license and their source in its README. They are outside
 * `public/`, so the site does not serve them.
 */
export const CV_FONTS_DIR = 'scripts/cv/fonts';

/**
 * File of each weight of the body font that the CV uses, in {@link CV_FONTS_DIR}, by the name of
 * the weight in the theme: regular for the texts, medium for the dates and bold for the titles.
 * They are static TrueType files, which Chromium embeds in the PDF as TrueType fonts, whose text
 * every reader can select and search: it would turn the variable font of the site into Type 3
 * fonts, which Preview and Safari cannot.
 */
export const CV_FONT_FILES = {
  regular: 'Montserrat-Regular.ttf',
  medium: 'Montserrat-Medium.ttf',
  bold: 'Montserrat-Bold.ttf',
};

/**
 * File of each icon of the contact details, relative to the project root, by its name: a
 * monochrome drawing in the color of its text.
 */
export const CV_ICON_FILES = {
  email: 'scripts/cv/icons/email.svg',
  location: 'scripts/cv/icons/location.svg',
  site: 'scripts/cv/icons/site.svg',
  linkedin: 'scripts/cv/icons/linkedin.svg',
};

/** Format of the font files of {@link CV_FONT_FILES}, in the `src` of their `@font-face` rules. */
export const FONT_FORMAT = 'truetype';

/** Font of the theme that the CV uses, in each weight of {@link CV_FONT_FILES}. */
export const FONTS_IN_USE = [{ font: 'cv', weights: Object.keys(CV_FONT_FILES) }];

/**
 * Scale of the images of the pages that `pnpm cv:audit` draws, to the size of the page in CSS
 * pixels: an A4 page gives 1,191 by 1,684 pixels, sharp enough to read its smallest text.
 */
export const AUDIT_PAGE_SCALE = 2;

/** Name of the file of the text of the CVs that `pnpm cv:audit` writes in its folder. */
export const AUDIT_TEXT_FILE = 'cv-text.md';

/** Argument of `pnpm cv` that prints and checks the CVs without writing any file. */
export const CHECK_ONLY_FLAG = '--check';

/** Spaces of any kind, which the text of a PDF breaks, joins or drops at the end of the lines. */
export const WHITESPACE_PATTERN = /\s+/g;

/**
 * Characters other than letters and digits, which a search for a keyword reads as the spaces
 * between words, e.g. the dot of `Node.js`.
 */
export const NON_WORD_CHARACTERS_PATTERN = /[^\p{L}\p{N}]+/gu;

/** Length of the start of a missing text quoted in a problem of the PDF. */
export const QUOTED_TEXT_LENGTH = 60;

/**
 * Separator of the name of a company and the title of its role, of the technologies, and of the
 * years and the school of a degree: the dot of the Experiences page, which also follows the job
 * title of the header. Its no-break space keeps the dot at the end of a line, never at the start
 * of the next.
 */
export const DETAILS_SEPARATOR = '\u00a0· ';

/**
 * Separator of the skills of a category, a comma as a sentence lists terms, which a screening tool
 * reads as separate terms.
 */
export const SKILLS_SEPARATOR = ', ';

/**
 * Separator of the start and the end of a period, an en dash as on the Experiences page
 * (`INLINE_PERIOD_MARK`) and in the years of the education.
 */
export const PERIOD_SEPARATOR = ' – ';

/**
 * The em dash, which no text of the CV may hold: the site owner keeps it out of every text that
 * a visitor reads, since it makes a text look written by an AI.
 */
export const EM_DASH = '\u2014';

/**
 * Sizes and spacing of the printed CV, on one A4 page as the layout of the site owner draws it.
 * They are drawn for paper, so they are not tokens of the site, which sizes its screens in pixels:
 * the colors, fonts, weights, line heights and letter spacings come from the theme.
 */
export const CV_LAYOUT = {
  /** Margin of the page. */
  pageMargin: '10mm 11mm',
  /** Font size of the texts. */
  bodyFontSize: '8.75pt',
  /** Font size of the author's name. */
  nameFontSize: '20pt',
  /** Font size of the job title and of the technologies that follow it. */
  jobTitleFontSize: '11pt',
  /** Font size of the contact details. */
  contactFontSize: '8.5pt',
  /** Font size of the title of each section. */
  sectionTitleFontSize: '9.5pt',
  /** Font size of the line that opens a role, the company and the title, and of a degree. */
  roleFontSize: '9.5pt',
  /** Font size of the periods, the technologies and the details of a degree. */
  detailsFontSize: '8.5pt',
  /** Space between the name and the job title, on their line. */
  nameGap: '4mm',
  /** Space between the header and the first section. */
  headerMarginBottom: '1mm',
  /** Space above each section. */
  sectionMarginTop: '3.5mm',
  /** Space under the title of each section. */
  sectionTitleMarginBottom: '1.5mm',
  /** Space between the title of a section and the rule that ends its line. */
  sectionRuleGap: '3mm',
  /** Thickness of the rule after each section title. */
  ruleWidth: '0.6pt',
  /** Space between two paragraphs, two degrees, and above the contact details. */
  itemGap: '1.5mm',
  /** Space between two roles. */
  roleGap: '3mm',
  /** Space between the lines of a role: its header, its text, its bullet points. */
  blockGap: '0.8mm',
  /** Indent of a bullet point, past its dot. */
  bulletIndent: '3mm',
  /** Diameter of the dot of a bullet point. */
  bulletDotSize: '1.2mm',
  /** Height of the bottom of the dot of a bullet point above the baseline of its text. */
  bulletDotRaise: '0.2em',
  /** Width of the column of the categories of the skills. */
  skillCategoryWidth: '29%',
  /** Space between the education and the languages, on the last row. */
  bottomRowGap: '8mm',
  /** Space between two contact details. */
  contactGap: '6mm',
  /** Side of the icon before a contact detail. */
  contactIconSize: '1.1em',
  /** Space between the icon of a contact detail and its text. */
  contactIconGap: '1.2mm',
};

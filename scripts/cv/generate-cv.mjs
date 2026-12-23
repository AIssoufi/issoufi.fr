// @ts-check
// Generates the CV of each language, a PDF of public/ (`CV_URLS` of
// src/constants/cv.ts), from the content of the site in that language: the
// name and the technologies of the home page, the experiences of the Experiences page, and
// the job title, the contact details, the profile, the skills, the education and the spoken
// languages of scripts/cv/.data/cv.json, which the site does not show. The profile writes the
// years of experience of the author, which change every 1 January (src/utils/career.ts): the
// CVs need a new run then too. Run `pnpm cv` after changing one of them, then commit the PDFs
// and the fingerprints of their content (scripts/cv/fingerprints.json): scripts/cv/cvs.spec.js
// fails while a CV no longer says what the site says. Chromium, from Playwright, prints each CV,
// in the font and colors of the site: the static font files of scripts/cv/fonts, so it needs no
// network. It prints each CV twice, and stops unless both prints hold the same bytes but their
// dates, then keeps a PDF of public/ that differs from the new one by its dates only, so a CV that
// did not change leaves git clean. `pnpm cv:check` (`--check`) prints and checks the CVs without
// writing any file, as the CI does.
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

import { chromium } from '@playwright/test';

import { checkFontsLoaded } from '../utils/browser.mjs';
import { PUBLIC_DIR, TRANSLATION_MODULES } from '../utils/constants.mjs';
import { getFirstFontFamily, listFontsInUse } from '../utils/fonts.mjs';
import { hasUnresolvedValue, toDataUrl } from '../utils/html.mjs';
import { loadSiteModules } from '../utils/site-modules.mjs';
import {
  CHECK_ONLY_FLAG,
  CV_BROWSER_ARGS,
  CV_FINGERPRINTS_FILE,
  CV_FONT_FILES,
  CV_FONTS_DIR,
  CV_ICON_FILES,
  CV_MAX_BYTES,
  CV_MAX_PAGES,
  DATA_MODULES,
  FONTS_IN_USE,
  SOURCE_MODULES,
} from './constants.mjs';
import { getCvFingerprint } from './utils/fingerprint.mjs';
import { renderFontFaces } from './utils/fonts.mjs';
import { toInlineIcon } from './utils/icons.mjs';
import { buildCvContents } from './utils/languages.mjs';
import { addPdfInfo, buildPdfInfo, listCvPdfInfo } from './utils/metadata.mjs';
import { findPdfProblems, isSamePdfApartFromDates, readPdf } from './utils/pdf.mjs';
import { renderCvStyles } from './utils/styles.mjs';
import { renderCvHtml } from './utils/template.mjs';
import {
  findMissingCvTexts,
  findUnwrittenKeywords,
  listCvLinks,
  listCvTexts,
} from './utils/texts.mjs';

/**
 * Parameters of {@link printPdf}.
 * @typedef {object} PrintPdfParams
 * @property {string} html - Page to print, from `renderCvHtml`.
 * @property {string[]} fonts - CSS fonts the page must load before it is printed, from
 * `listFontsInUse`.
 * @property {Record<string, string>} info - Entries to add to the document information of the
 * PDF, from `buildPdfInfo`.
 */

/**
 * Prints the page in Chromium as an A4 PDF, once its fonts are loaded: tagged, so that screen
 * readers and applicant tracking systems read it in order, with its texts selectable and its
 * links clickable. Chromium writes its title only: the document information gets the author, the
 * subject and the keywords of the CV, from `info`.
 * @param {PrintPdfParams} params
 * @returns {Promise<Buffer>} The PDF file.
 * @throws {Error} When a font did not load, as when a weight of the CV has no file.
 */
const printPdf = async ({ html, fonts, info }) => {
  const browser = await chromium.launch({ args: CV_BROWSER_ARGS });
  try {
    const page = await browser.newPage();
    await page.setContent(html, { waitUntil: 'networkidle' });
    await checkFontsLoaded({ page, fonts });

    const pdf = await page.pdf({ preferCSSPageSize: true, printBackground: true, tagged: true });
    return addPdfInfo({ pdf, info });
  } finally {
    await browser.close();
  }
};

const isCheckOnly = process.argv.slice(2).includes(CHECK_ONLY_FLAG);

const { sources, data, translations } = await loadSiteModules({
  sources: SOURCE_MODULES,
  data: DATA_MODULES,
  translations: TRANSLATION_MODULES,
});
const { theme } = sources.theme;
const { LANGUAGES, DEFAULT_LANGUAGE } = sources.i18nConstants;
/** @type {Record<string, string>} */
const cvUrls = sources.cvLink.CV_URLS;

const contents = await buildCvContents({
  languages: LANGUAGES,
  defaultLanguage: DEFAULT_LANGUAGE,
  // Each module of translations exports them under the code of its language
  translations: Object.fromEntries(
    Object.entries(translations).map(([language, module]) => [language, module[language]]),
  ),
  translateKey: sources.i18nUtils.translateKey,
  getPageUrl: sources.pages.getPageUrl,
  homePath: sources.pages.HOME_PAGE.path,
  siteUrl: sources.pages.SITE_URL,
  linkedInUrl: sources.profiles.LINKEDIN_PROFILE_URL,
  cvData: data.cv.default,
  experiences: data.experiences.default,
  years: sources.career.getYearsOfExperience(),
});
contents.forEach(content => {
  const missingTexts = findMissingCvTexts(content);
  if (missingTexts.length > 0) {
    throw new Error(`Texts missing from the ${content.language} CV: ${missingTexts.join(', ')}`);
  }
  const unwrittenKeywords = findUnwrittenKeywords(content);
  if (unwrittenKeywords.length > 0) {
    throw new Error(
      `Keywords of the ${content.language} CV that it never writes: ${unwrittenKeywords.join(', ')}`,
    );
  }
});

const styles = renderCvStyles(theme);
// The theme is read untyped: a renamed token shows as undefined
if (hasUnresolvedValue(styles)) throw new Error('A design token of the CV is missing');

const fontFamily = getFirstFontFamily(theme.fonts.cv);
const fontFaces = renderFontFaces({
  family: fontFamily,
  faces: Object.entries(CV_FONT_FILES).map(([weight, fileName]) => ({
    weight: theme.fontWeights[weight],
    url: toDataUrl({ content: readFileSync(join(CV_FONTS_DIR, fileName)), fileName }),
  })),
});
const fonts = listFontsInUse({ theme, fontsInUse: FONTS_IN_USE });

const icons = Object.fromEntries(
  Object.entries(CV_ICON_FILES).map(([name, file]) => [
    name,
    toInlineIcon(readFileSync(file, 'utf8')),
  ]),
);
const invalidIcons = Object.keys(icons).filter(name => icons[name] === '');
if (invalidIcons.length > 0) {
  throw new Error(`Icons of the CV that hold no SVG drawing: ${invalidIcons.join(', ')}`);
}

/** @type {{ fileName: string, file: Buffer }[]} */
const files = [];
// One after the other, so that only one Chromium runs at a time
for (const content of contents) {
  const fileName = join(PUBLIC_DIR, cvUrls[content.language]);
  const html = renderCvHtml({ content, styles, fontFaces, icons });
  const info = buildPdfInfo(content);
  const file = await printPdf({ html, fonts, info });
  const problems = findPdfProblems({
    pdf: await readPdf(file),
    byteCount: file.length,
    maxBytes: CV_MAX_BYTES,
    maxPages: CV_MAX_PAGES,
    texts: listCvTexts(content),
    links: listCvLinks(content),
    fontFamily,
    info: listCvPdfInfo(content),
  });
  if (problems.length > 0) {
    throw new Error(`${fileName} would be wrong:\n- ${problems.join('\n- ')}`);
  }
  // A second browser, as the next run of the script would launch
  const reprint = await printPdf({ html, fonts, info });
  if (!isSamePdfApartFromDates({ pdf: file, otherPdf: reprint })) {
    throw new Error(
      `Chromium printed ${fileName} twice with other bytes than its dates: each run would change ` +
        'it in git. Compare two prints (`cmp -l`) and handle the bytes that change as the dates.',
    );
  }
  files.push({ fileName, file });
}

/**
 * Writes the PDFs and the fingerprints of their content, once every CV is printed and checked,
 * so a failure leaves none of them changed. A PDF of public/ that differs from the new one by its
 * dates only stays as it is.
 */
const writeCvs = () => {
  files.forEach(({ fileName, file }) => {
    const previousFile = existsSync(fileName) ? readFileSync(fileName) : undefined;
    if (isSamePdfApartFromDates({ pdf: file, otherPdf: previousFile })) {
      console.log(`Kept ${fileName}: only its dates would change`);
      return;
    }
    writeFileSync(fileName, file);
    console.log(`Wrote ${fileName}: ${file.length} bytes (limit ${CV_MAX_BYTES})`);
  });
  const fingerprints = Object.fromEntries(
    contents.map(content => [content.language, getCvFingerprint(content)]),
  );
  writeFileSync(CV_FINGERPRINTS_FILE, `${JSON.stringify(fingerprints, null, 2)}\n`);
  console.log(`Wrote ${CV_FINGERPRINTS_FILE}`);
};

if (isCheckOnly) {
  console.log(`Printed each of the ${files.length} CVs twice, with the same bytes but the dates`);
} else {
  writeCvs();
}

// @ts-check
import { getDocument, OPS, VerbosityLevel } from 'pdfjs-dist/legacy/build/pdf.mjs';

import { EM_DASH, QUOTED_TEXT_LENGTH, WHITESPACE_PATTERN } from '../constants.mjs';
import {
  FONT_SUBSET_PREFIX_PATTERN,
  LINE_BREAK_IN_WORD_PATTERN,
  PDF_DATE_PATTERN,
  TYPE3_FONT_TYPE,
} from './constants.mjs';

/**
 * A font of a PDF, as pdf.js reads it.
 * @typedef {object} PdfFont
 * @property {string} name - Name of the font, e.g. `AAAAAA+Montserrat-Regular`.
 * @property {string} type - Type of the font, e.g. `CIDFontType2` or `Type3`.
 */

/**
 * What a PDF holds, as pdf.js reads it, the library of the PDF reader of Firefox.
 * @typedef {object} PdfSummary
 * @property {number} pageCount - Number of pages.
 * @property {string} text - Text of every page, as a reader extracts it to select or search it.
 * @property {string[]} pages - Text of each page, line by line, as a reader copies it.
 * @property {string[]} links - URL of every link, in the order of the pages.
 * @property {PdfFont[]} fonts - Fonts that draw the text, each one once.
 * @property {Record<string, string>} info - Texts of the document information, by their key in
 * the PDF, e.g. `{ Title: 'CV - Issoufi ADAM', Subject: '…' }`.
 */

/**
 * Reads the text, the links, the fonts and the document information of a PDF with pdf.js, as a
 * PDF reader does to select, search, open and describe them.
 * @param {Uint8Array} data - Content of the PDF file.
 * @returns {Promise<PdfSummary>} What the PDF holds.
 * @throws {Error} When the data is not a PDF.
 * @example
 * const { pageCount, text } = await readPdf(readFileSync('public/CV - Adam Issoufi.pdf'));
 */
export const readPdf = async data => {
  const loadingTask = getDocument({
    // pdf.js takes the buffer it reads: a copy leaves the caller's one untouched
    data: new Uint8Array(data),
    // Gives the type of each font, to find the Type 3 ones
    fontExtraProperties: true,
    useSystemFonts: false,
    // Its warnings, such as a standard font it does not draw, say nothing about the text
    verbosity: VerbosityLevel.ERRORS,
  });

  try {
    const document = await loadingTask.promise;
    const texts = [];
    /** @type {string[]} */
    const pages = [];
    const links = [];
    /** @type {Map<string, PdfFont>} */
    const fonts = new Map();
    for (let pageNumber = 1; pageNumber <= document.numPages; pageNumber += 1) {
      const page = await document.getPage(pageNumber);
      const { items } = await page.getTextContent();
      // readPdf asks for no marked-content item, such as the start of a tagged paragraph, which
      // holds no text: the filter keeps the text items alone, should pdf.js list one
      const textItems = items.filter(item => 'str' in item);
      texts.push(textItems.map(({ str }) => str).join(' '));
      pages.push(
        textItems
          .map(({ str, hasEOL }) => (hasEOL ? `${str}\n` : str))
          .join('')
          .trimEnd(),
      );

      const annotations = await page.getAnnotations();
      links.push(...annotations.map(({ url }) => url).filter(url => typeof url === 'string'));

      const { fnArray, argsArray } = await page.getOperatorList();
      fnArray.forEach((operator, index) => {
        if (operator !== OPS.setFont) return;

        const [fontId] = argsArray[index];
        const { name = '', type = '' } = page.commonObjs.get(fontId);
        fonts.set(fontId, { name, type });
      });
    }
    const { info } = await document.getMetadata();
    return {
      pageCount: document.numPages,
      text: texts.join(' '),
      pages,
      links,
      fonts: [...fonts.values()],
      // pdf.js adds facts of its own to the entries of the file, such as flags: the texts alone
      // stay, with the version of the PDF
      info: Object.fromEntries(
        Object.entries(info).filter(([, value]) => typeof value === 'string'),
      ),
    };
  } finally {
    // Stops the worker of pdf.js, which would keep Node.js running
    await loadingTask.destroy();
  }
};

/**
 * Prepares a text for a search in the text of a PDF: a reader joins the lines of a paragraph
 * with a space or with nothing, and writes ligatures and spaces in its own way, and a title
 * written in capitals by its style holds capitals, so the search compares the letters alone.
 * @param {string} text - Text to prepare.
 * @returns {string} The text in the Unicode NFKC form, in lower case, without any space.
 */
const toSearchableText = text =>
  text.normalize('NFKC').toLowerCase().replace(WHITESPACE_PATTERN, '');

/**
 * Writes the start of a text in a problem, so a long paragraph stays readable.
 * @param {string} text - Text to quote.
 * @returns {string} The text, cut after {@link QUOTED_TEXT_LENGTH} characters.
 */
const quote = text =>
  text.length > QUOTED_TEXT_LENGTH ? `${text.slice(0, QUOTED_TEXT_LENGTH)}…` : text;

/**
 * Parameters of {@link findTextsOutOfOrder}.
 * @typedef {object} FindTextsOutOfOrderParams
 * @property {string} searchableText - Text of the PDF, from {@link toSearchableText}.
 * @property {string[]} texts - Texts the PDF must hold, in the order of the page.
 */

/**
 * Lists the texts that the PDF holds, but not after the text that precedes them on the page, as
 * when Chromium paints a positioned element after the rest of its page: a reader, a screen reader
 * or the parser of a recruiting tool then reads it out of its place. Each text is searched after
 * the one before it. A missing one, which {@link findPdfProblems} reports apart, and a blank one,
 * which every place holds, are skipped.
 * @param {FindTextsOutOfOrderParams} params
 * @returns {string[]} One sentence per text out of its place.
 */
const findTextsOutOfOrder = ({ searchableText, texts }) => {
  const problems = [];
  let position = 0;
  let previousText = '';
  for (const text of texts) {
    const searchable = toSearchableText(text);
    if (searchable === '') continue;

    const index = searchableText.indexOf(searchable, position);
    const isFoundAfterPrevious = index !== -1;
    if (isFoundAfterPrevious) {
      position = index + searchable.length;
      previousText = text;
    } else if (searchableText.includes(searchable)) {
      problems.push(
        `the text "${quote(text)}" comes before "${quote(previousText)}", not after it`,
      );
    }
  }
  return problems;
};

/**
 * Parameters of {@link findCutWords}.
 * @typedef {object} FindCutWordsParams
 * @property {string[]} pages - Text of each page of the PDF, line by line, as a reader copies it.
 * @property {string[]} texts - Texts the PDF must hold.
 */

/**
 * Lists the words that the PDF holds with a space among their letters, as when Chromium spreads
 * the letters of a title too far apart: a recruiting tool then finds neither the section nor the
 * keyword. A line may still end after a hyphen or a slash of a word. A missing word belongs to a
 * missing text, which {@link findPdfProblems} reports apart.
 * @param {FindCutWordsParams} params
 * @returns {string[]} One sentence per word, each one once.
 */
const findCutWords = ({ pages, texts }) => {
  const pdfText = pages.join('\n');
  const readableText = pdfText
    .normalize('NFKC')
    .toLowerCase()
    .replace(LINE_BREAK_IN_WORD_PATTERN, '');
  const searchableText = toSearchableText(pdfText);
  const words = new Set(texts.flatMap(text => text.normalize('NFKC').split(WHITESPACE_PATTERN)));
  /** @param {string} word */
  const isCut = word =>
    !readableText.includes(word.toLowerCase()) && searchableText.includes(word.toLowerCase());

  return [...words].filter(isCut).map(word => `the word "${word}" is cut by spaces`);
};

/**
 * Parameters of {@link findPdfProblems}.
 * @typedef {object} FindPdfProblemsParams
 * @property {PdfSummary} pdf - What the PDF holds, from {@link readPdf}.
 * @property {number} byteCount - Size of the PDF file, in bytes.
 * @property {number} maxBytes - Largest size allowed, in bytes.
 * @property {number} maxPages - Most pages allowed.
 * @property {string[]} texts - Texts the PDF must hold, in the order of the page, from
 * `listCvTexts`.
 * @property {string[]} links - URLs the PDF must link to, and no other, from `listCvLinks`.
 * @property {string} fontFamily - Family of every font of the PDF, e.g. `Montserrat`: another one
 * means that the browser drew some characters in a fallback font.
 * @property {Record<string, string>} info - Texts the document information must hold, by their
 * key in the PDF, e.g. `{ Title: 'CV - Issoufi ADAM', Subject: '…' }`.
 */

/**
 * Lists what is wrong with a generated CV: too heavy or too long, a Type 3 font, whose text
 * Preview and Safari can neither select nor search, a font other than the one of the site, an em
 * dash in its text, a text or a link of the site that the PDF lacks, a link that the CV does not
 * list, a text that it reads out of the order of the page, a word that it cuts with spaces, or
 * document information other than the CV says.
 * @param {FindPdfProblemsParams} params
 * @returns {string[]} One sentence per problem, none when the PDF is right.
 * @example
 * findPdfProblems({ pdf, byteCount, maxBytes: 500_000, maxPages: 2, texts, links, fontFamily,
 *   info });
 * // ['the font AAAAAA+Montserrat-Regular is a Type 3 font, whose text Preview cannot select']
 */
export const findPdfProblems = ({
  pdf,
  byteCount,
  maxBytes,
  maxPages,
  texts,
  links,
  fontFamily,
  info,
}) => {
  const searchableText = toSearchableText(pdf.text);
  const family = toSearchableText(fontFamily);
  const isTooHeavy = byteCount > maxBytes;
  const isPageCountWrong = pdf.pageCount < 1 || pdf.pageCount > maxPages;
  const hasNoFont = pdf.fonts.length === 0;
  const hasEmDash = pdf.text.includes(EM_DASH);
  /** @param {PdfFont} font */
  const isOtherFamily = ({ name }) =>
    !toSearchableText(name.replace(FONT_SUBSET_PREFIX_PATTERN, '')).startsWith(family);
  /** @param {string} text */
  const isMissingText = text => !searchableText.includes(toSearchableText(text));
  /** @param {string} link */
  const isMissingLink = link => !pdf.links.includes(link);
  /** @param {string} link */
  const isUnlistedLink = link => !links.includes(link);
  /** @param {[string, string]} entry */
  const isOtherInfo = ([key, value]) => pdf.info[key] !== value;

  return [
    ...(isTooHeavy ? [`it weighs ${byteCount} bytes, over ${maxBytes}`] : []),
    ...(isPageCountWrong ? [`it has ${pdf.pageCount} pages, out of 1 to ${maxPages}`] : []),
    ...(hasNoFont ? ['it has no font, so no text'] : []),
    ...pdf.fonts
      .filter(({ type }) => type === TYPE3_FONT_TYPE)
      .map(({ name }) => `the font ${name} is a Type 3 font, whose text Preview cannot select`),
    ...pdf.fonts
      .filter(isOtherFamily)
      .map(({ name }) => `the font ${name} is not ${fontFamily}, the font of the site`),
    ...(hasEmDash ? ['its text holds an em dash, which the site keeps out of its texts'] : []),
    ...texts.filter(isMissingText).map(text => `the text "${quote(text)}" is missing`),
    ...findTextsOutOfOrder({ searchableText, texts }),
    ...findCutWords({ pages: pdf.pages, texts }),
    ...links.filter(isMissingLink).map(link => `the link ${link} is missing`),
    ...pdf.links.filter(isUnlistedLink).map(link => `the link ${link} is not one of the CV`),
    ...Object.entries(info)
      .filter(isOtherInfo)
      .map(([key, value]) => `its ${key} is "${pdf.info[key] ?? ''}", not "${value}"`),
  ];
};

/**
 * Gives the bytes of a PDF as text, one character per byte, with empty creation and
 * modification dates.
 * @param {Uint8Array} pdf - Content of the PDF file.
 * @returns {string} The PDF without its dates.
 */
const removePdfDates = pdf => Buffer.from(pdf).toString('latin1').replace(PDF_DATE_PATTERN, '$1()');

/**
 * Parameters of {@link isSamePdfApartFromDates}.
 * @typedef {object} IsSamePdfApartFromDatesParams
 * @property {Uint8Array} pdf - Content of a PDF file.
 * @property {Uint8Array} [otherPdf] - Content of the PDF file to compare it with, none when there
 * is no such file yet.
 */

/**
 * Tells whether two PDF files hold the same bytes but their creation and modification dates, as
 * when Chromium prints the same page twice: keeping the file already written then leaves git
 * clean when the CV did not change.
 * @param {IsSamePdfApartFromDatesParams} params
 * @returns {boolean} Whether only the dates differ, or nothing.
 * @example
 * const otherPdf = readFileSync('public/CV - Adam Issoufi.pdf');
 * isSamePdfApartFromDates({ pdf: printed, otherPdf });
 * // true
 */
export const isSamePdfApartFromDates = ({ pdf, otherPdf }) => {
  if (!otherPdf) return false;

  return removePdfDates(pdf) === removePdfDates(otherPdf);
};

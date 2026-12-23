// @vitest-environment node
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

import { getDocument } from 'pdfjs-dist/legacy/build/pdf.mjs';

import { CV_URLS } from '../../../src/constants/cv.ts';
import { PUBLIC_DIR } from '../../utils/constants.mjs';
import { EM_DASH } from '../constants.mjs';
import { findPdfProblems, isSamePdfApartFromDates, readPdf } from './pdf.mjs';
import { buildPdf } from './pdfTestUtils.js';

describe('readPdf', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('reads the text, the links, the fonts and the document information of each page', async () => {
    const pdf = await readPdf(
      buildPdf({
        pages: [
          { text: 'ADAM Issoufi', url: 'mailto:adam@example.com' },
          { text: 'Experiences', url: 'https://issoufi.fr/' },
        ],
        info: '/Title (CV - ADAM Issoufi) /Subject <FEFF00E9>',
      }),
    );

    expect(pdf).toEqual({
      pageCount: 2,
      text: 'ADAM Issoufi Experiences',
      pages: ['ADAM Issoufi', 'Experiences'],
      links: ['mailto:adam@example.com', 'https://issoufi.fr/'],
      fonts: [{ name: 'Helvetica', type: 'Type1' }],
      info: { PDFFormatVersion: '1.4', Title: 'CV - ADAM Issoufi', Subject: 'é' },
    });
  });

  it('reads no document information but the version of a PDF without any', async () => {
    const pdf = await readPdf(buildPdf({ pages: [{ text: 'CV' }] }));

    expect(pdf.info).toEqual({ PDFFormatVersion: '1.4' });
  });

  it('finds no link on a page without one', async () => {
    const pdf = await readPdf(buildPdf({ pages: [{ text: 'CV' }] }));

    expect(pdf.links).toEqual([]);
  });

  it('leaves the data it reads untouched', async () => {
    const data = buildPdf({ pages: [{ text: 'CV' }] });
    const copy = data.slice();

    await readPdf(data);

    expect(data).toEqual(copy);
  });

  it('reads the lines of each page, which the text of the PDF joins with a space', async () => {
    const pdf = await readPdf(
      buildPdf({ pages: [{ text: 'ADAM Issoufi\nDeveloper\nParis' }, { text: 'Experience' }] }),
    );

    expect(pdf.pages).toEqual(['ADAM Issoufi\nDeveloper\nParis', 'Experience']);
    expect(pdf.text).toBe('ADAM Issoufi Developer Paris Experience');
  });

  it('reads no line on a page without text', async () => {
    const pdf = await readPdf(buildPdf({ pages: [{ text: '' }] }));

    expect(pdf.pages).toEqual(['']);
  });

  it('leaves out the marked-content items of the text, which hold none', async () => {
    // pdf.js lists them only with `includeMarkedContent`: a spy on its page prototype adds them
    const loadingTask = getDocument({ data: buildPdf({ pages: [{ text: 'CV' }] }) });
    const pagePrototype = Object.getPrototypeOf(await (await loadingTask.promise).getPage(1));
    await loadingTask.destroy();
    const { getTextContent } = pagePrototype;
    vi.spyOn(pagePrototype, 'getTextContent').mockImplementation(async function (...args) {
      const content = await getTextContent.apply(this, args);
      const items = [
        { type: 'beginMarkedContentProps', tag: 'P', id: 'p1' },
        ...content.items,
        { type: 'endMarkedContent' },
      ];
      return { ...content, items };
    });

    const pdf = await readPdf(
      buildPdf({ pages: [{ text: 'ADAM Issoufi' }, { text: 'Experiences' }] }),
    );

    expect(pdf.text).toBe('ADAM Issoufi Experiences');
  });

  it('fails on data that is not a PDF', async () => {
    await expect(readPdf(new TextEncoder().encode('not a PDF'))).rejects.toThrow();
  });
});

describe('findPdfProblems', () => {
  /** A right CV: one page, its texts and links, in Montserrat. */
  const PDF = {
    pageCount: 1,
    text: 'ADAM Issoufi Développeur full- stack JavaScript EXPÉRIENCES Mail',
    pages: ['ADAM Issoufi\nDéveloppeur full-\nstack JavaScript\nEXPÉRIENCES\nMail'],
    links: ['mailto:adam@example.com'],
    fonts: [
      { name: 'AAAAAA+Montserrat-Regular', type: 'CIDFontType2' },
      { name: 'BAAAAA+Montserrat-Bold', type: 'CIDFontType2' },
    ],
    info: { PDFFormatVersion: '1.4', Title: 'CV - ADAM Issoufi', Subject: 'CV', Creator: 'Skia' },
  };

  /** Parameters of a right CV. */
  const PARAMS = {
    pdf: PDF,
    byteCount: 100_000,
    maxBytes: 500_000,
    maxPages: 2,
    texts: ['ADAM Issoufi', 'Développeur full-stack JavaScript', 'Expériences'],
    links: ['mailto:adam@example.com'],
    fontFamily: 'Montserrat',
    info: { Title: 'CV - ADAM Issoufi', Subject: 'CV' },
  };

  it('finds none in a right CV', () => {
    expect(findPdfProblems(PARAMS)).toEqual([]);
  });

  it('finds a text whatever the spaces, the line breaks and the case of the PDF', () => {
    const pdf = { ...PDF, text: 'ADAM Issoufi\nDéveloppeur  full-\nstack JavaScript expériences' };

    expect(findPdfProblems({ ...PARAMS, pdf })).toEqual([]);
  });

  it('finds a text that the PDF writes with a ligature', () => {
    const pdf = { ...PDF, text: 'ﬁchier' };

    expect(findPdfProblems({ ...PARAMS, pdf, texts: ['fichier'] })).toEqual([]);
  });

  it('reports a CV over the size limit, but not at it', () => {
    expect(findPdfProblems({ ...PARAMS, byteCount: 500_000 })).toEqual([]);
    expect(findPdfProblems({ ...PARAMS, byteCount: 500_001 })).toEqual([
      'it weighs 500001 bytes, over 500000',
    ]);
  });

  it.each([0, 3])('reports a CV of %i pages', pageCount => {
    expect(findPdfProblems({ ...PARAMS, pdf: { ...PDF, pageCount } })).toEqual([
      `it has ${pageCount} pages, out of 1 to 2`,
    ]);
  });

  it('accepts a CV of as many pages as allowed', () => {
    expect(findPdfProblems({ ...PARAMS, pdf: { ...PDF, pageCount: 2 } })).toEqual([]);
  });

  it('reports a Type 3 font, whose text Preview cannot select', () => {
    const fonts = [{ name: 'AAAAAA+Montserrat-Regular', type: 'Type3' }];

    expect(findPdfProblems({ ...PARAMS, pdf: { ...PDF, fonts } })).toEqual([
      'the font AAAAAA+Montserrat-Regular is a Type 3 font, whose text Preview cannot select',
    ]);
  });

  it('reports a font of another family, in which the browser drew missing characters', () => {
    const fonts = [...PDF.fonts, { name: 'CAAAAA+LucidaGrande', type: 'CIDFontType2' }];

    expect(findPdfProblems({ ...PARAMS, pdf: { ...PDF, fonts } })).toEqual([
      'the font CAAAAA+LucidaGrande is not Montserrat, the font of the site',
    ]);
  });

  it('accepts the font of the site with a family name of several words, and without subset', () => {
    const fonts = [{ name: 'SpaceGrotesk-Regular', type: 'TrueType' }];

    expect(
      findPdfProblems({ ...PARAMS, pdf: { ...PDF, fonts }, fontFamily: 'Space Grotesk' }),
    ).toEqual([]);
  });

  it('reports a PDF without font, which holds no text', () => {
    expect(findPdfProblems({ ...PARAMS, pdf: { ...PDF, fonts: [] } })).toContain(
      'it has no font, so no text',
    );
  });

  it('reports an em dash in the text', () => {
    const pdf = { ...PDF, text: `${PDF.text} oct. 2025 ${EM_DASH} sept. 2026` };

    expect(findPdfProblems({ ...PARAMS, pdf })).toEqual([
      'its text holds an em dash, which the site keeps out of its texts',
    ]);
  });

  it('accepts an en dash and a hyphen', () => {
    const pdf = { ...PDF, text: `${PDF.text} oct. 2025 – sept. 2026 full-stack` };

    expect(findPdfProblems({ ...PARAMS, pdf })).toEqual([]);
  });

  it('reports each missing text, quoting the start of a long one', () => {
    const longText =
      'Conception et évolution d’API de composants React robustes, documentées sous Storybook';

    expect(findPdfProblems({ ...PARAMS, texts: ['Sewan Groupe', longText] })).toEqual([
      'the text "Sewan Groupe" is missing',
      'the text "Conception et évolution d’API de composants React robustes, …" is missing',
    ]);
  });

  it('reports a text that the PDF reads before the one that precedes it on the page', () => {
    const pdf = { ...PDF, text: 'ADAM Issoufi EXPÉRIENCES Développeur full-stack JavaScript' };

    expect(findPdfProblems({ ...PARAMS, pdf })).toEqual([
      'the text "Expériences" comes before "Développeur full-stack JavaScript", not after it',
    ]);
  });

  it('reports a text that the PDF reads twice only once in its place', () => {
    const texts = ['React.js', 'Sewan Groupe', 'React.js', 'Vite'];
    const pdf = { ...PDF, text: 'React.js Sewan Groupe React.js · Vitest' };

    expect(findPdfProblems({ ...PARAMS, pdf, texts })).toEqual([]);
    expect(findPdfProblems({ ...PARAMS, pdf, texts: [...texts, 'React.js'] })).toEqual([
      'the text "React.js" comes before "Vite", not after it',
    ]);
  });

  it('reports a missing text as missing, not out of its place', () => {
    const texts = ['ADAM Issoufi', 'Sewan Groupe', 'Expériences'];

    expect(findPdfProblems({ ...PARAMS, texts })).toEqual(['the text "Sewan Groupe" is missing']);
  });

  it('skips a blank text, which every place of the PDF holds', () => {
    expect(findPdfProblems({ ...PARAMS, texts: ['ADAM Issoufi', ' ', 'Expériences'] })).toEqual([]);
    expect(findPdfProblems({ ...PARAMS, texts: ['Expériences', '', 'ADAM Issoufi'] })).toEqual([
      'the text "ADAM Issoufi" comes before "Expériences", not after it',
    ]);
  });

  it('reports each entry of the document information that the PDF lacks or holds otherwise', () => {
    const info = { Title: 'CV - ADAM Issoufi - Développeur', Subject: 'CV', Keywords: 'React' };

    expect(findPdfProblems({ ...PARAMS, info })).toEqual([
      'its Title is "CV - ADAM Issoufi", not "CV - ADAM Issoufi - Développeur"',
      'its Keywords is "", not "React"',
    ]);
  });

  it('reports each word that the PDF cuts with spaces, once', () => {
    const pages = ['A D AM Issoufi\nDéveloppeur full-stack JavaScript', 'E XP É RIENCES'];
    const pdf = { ...PDF, pages };

    expect(findPdfProblems({ ...PARAMS, pdf, texts: [...PARAMS.texts, 'Expériences'] })).toEqual([
      'the text "Expériences" comes before "Expériences", not after it',
      'the word "ADAM" is cut by spaces',
      'the word "Expériences" is cut by spaces',
    ]);
  });

  it('accepts a line that ends after a hyphen or a slash of a word', () => {
    const pdf = { ...PDF, text: 'full- stack CI/ CD', pages: ['full-\nstack CI/\nCD'] };

    expect(findPdfProblems({ ...PARAMS, pdf, texts: ['full-stack CI/CD'] })).toEqual([]);
  });

  it('reports each missing link', () => {
    const links = [...PARAMS.links, 'https://github.com/AIssoufi'];

    expect(findPdfProblems({ ...PARAMS, links })).toEqual([
      'the link https://github.com/AIssoufi is missing',
    ]);
  });

  it('reports each link that the CV does not list, as a contact detail taken off it', () => {
    const pdf = { ...PDF, links: [...PDF.links, 'tel:+33600000000'] };

    expect(findPdfProblems({ ...PARAMS, pdf })).toEqual([
      'the link tel:+33600000000 is not one of the CV',
    ]);
  });

  it('accepts a link that the PDF repeats, as one that wraps on two lines', () => {
    const pdf = { ...PDF, links: [...PDF.links, ...PDF.links] };

    expect(findPdfProblems({ ...PARAMS, pdf })).toEqual([]);
  });

  it('finds every problem at once', () => {
    const pdf = { ...PDF, pageCount: 3, links: [] };

    expect(findPdfProblems({ ...PARAMS, pdf, byteCount: 600_000 })).toEqual([
      'it weighs 600000 bytes, over 500000',
      'it has 3 pages, out of 1 to 2',
      'the link mailto:adam@example.com is missing',
    ]);
  });
});

describe('isSamePdfApartFromDates', () => {
  /** Writes the bytes of a PDF whose information dictionary holds these entries. */
  const encodeInfo = info => new TextEncoder().encode(`%PDF-1.4\n1 0 obj\n<< ${info} >>\nendobj\n`);
  const INFO =
    "/Creator (Chromium) /CreationDate (D:20261018172454+00'00') /ModDate (D:20261018172454+00'00')";
  const PDF = encodeInfo(INFO);

  it('finds a PDF the same as itself', () => {
    expect(isSamePdfApartFromDates({ pdf: PDF, otherPdf: PDF.slice() })).toBe(true);
  });

  // A real PDF whose date changes length also moves the offsets of its cross-reference table,
  // which then differ: that file is written again
  it('ignores the creation and the modification dates', () => {
    const otherPdf = encodeInfo(
      "/Creator (Chromium) /CreationDate (D:20261018234147+00'00') /ModDate (D:20261019034028Z)",
    );

    expect(isSamePdfApartFromDates({ pdf: PDF, otherPdf })).toBe(true);
  });

  it('ignores a date written right after its key', () => {
    const pdf = encodeInfo("/CreationDate(D:20261018172454+00'00')/ModDate(D:20261018172454Z)");
    const otherPdf = encodeInfo(
      "/CreationDate(D:20261019034028+00'00')/ModDate(D:20261019034028Z)",
    );

    expect(isSamePdfApartFromDates({ pdf, otherPdf })).toBe(true);
  });

  it('ignores a date that holds an escaped parenthesis', () => {
    const otherPdf = encodeInfo(
      "/Creator (Chromium) /CreationDate (D:2026\\)1018) /ModDate (D:20261018172454+00'00')",
    );

    expect(isSamePdfApartFromDates({ pdf: PDF, otherPdf })).toBe(true);
  });

  it('finds a PDF with another byte than its dates different', () => {
    const otherPdf = encodeInfo(INFO.replace('Chromium', 'Chromiun'));

    expect(isSamePdfApartFromDates({ pdf: PDF, otherPdf })).toBe(false);
  });

  it('finds a PDF without its dates different from one with them', () => {
    const otherPdf = encodeInfo('/Creator (Chromium)');

    expect(isSamePdfApartFromDates({ pdf: PDF, otherPdf })).toBe(false);
  });

  it('compares PDFs without dates byte for byte', () => {
    const pdf = encodeInfo('/Creator (Chromium)');

    expect(isSamePdfApartFromDates({ pdf, otherPdf: pdf.slice() })).toBe(true);
    expect(isSamePdfApartFromDates({ pdf, otherPdf: encodeInfo('/Creator (Skia)') })).toBe(false);
  });

  it('compares empty files', () => {
    expect(isSamePdfApartFromDates({ pdf: new Uint8Array(), otherPdf: new Uint8Array() })).toBe(
      true,
    );
    expect(isSamePdfApartFromDates({ pdf: PDF, otherPdf: new Uint8Array() })).toBe(false);
  });

  it('finds no file the same as a PDF', () => {
    expect(isSamePdfApartFromDates({ pdf: PDF })).toBe(false);
    expect(isSamePdfApartFromDates({ pdf: PDF, otherPdf: undefined })).toBe(false);
  });

  it.each(Object.values(CV_URLS))('ignores the dates of %s only', url => {
    const pdf = readFileSync(join(PUBLIC_DIR, url));
    const redatedText = pdf
      .toString('latin1')
      .replace(/(\/(?:CreationDate|ModDate) \(D:)\d{14}/g, '$119700101000000');
    const redatedPdf = Buffer.from(redatedText, 'latin1');
    // The last byte of the file, a line feed, written as another one
    const changedPdf = Buffer.concat([pdf.subarray(0, -1), Buffer.from(' ')]);

    expect(redatedPdf.equals(pdf)).toBe(false);
    expect(isSamePdfApartFromDates({ pdf, otherPdf: redatedPdf })).toBe(true);
    expect(isSamePdfApartFromDates({ pdf, otherPdf: changedPdf })).toBe(false);
  });
});

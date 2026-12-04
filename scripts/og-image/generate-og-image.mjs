// @ts-check
// Regenerates the link preview image of each language, public/og-image.jpg in French and
// public/og-image-en.jpg in English (`OG_IMAGE_PATHS` of src/utils/pages.ts), from the texts of the
// identity of the site in that language and the design tokens: run `pnpm og-image` after changing
// one of them. Chromium, from Playwright, renders each image in the web fonts of the site, read
// from public/fonts/, and saves it as a JPEG.
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

import { chromium } from '@playwright/test';

import { checkFontsLoaded } from '../utils/browser.mjs';
import { PUBLIC_DIR, TRANSLATION_MODULES } from '../utils/constants.mjs';
import { listFontsInUse } from '../utils/fonts.mjs';
import { findMissingTexts, getHomeTexts } from '../utils/home-texts.mjs';
import { hasUnresolvedValue, toDataUrl } from '../utils/html.mjs';
import { loadSiteModules } from '../utils/site-modules.mjs';
import {
  FONTS_IN_USE,
  OG_IMAGE_HEIGHT_PX,
  OG_IMAGE_JPEG_QUALITY,
  OG_IMAGE_MAX_BYTES,
  OG_IMAGE_WIDTH_PX,
  SOURCE_MODULES,
} from './constants.mjs';
import { renderOgImageHtml, renderOgImageStyles } from './utils/template.mjs';

/**
 * Parameters of {@link takeScreenshot}.
 * @typedef {object} TakeScreenshotParams
 * @property {string} html - Page to render, from `renderOgImageHtml`.
 * @property {string[]} fonts - CSS fonts the page must load before the screenshot, from
 * `listFontsInUse`.
 */

/**
 * Renders the page in Chromium at the size of the image, once its fonts are loaded.
 * @param {TakeScreenshotParams} params
 * @returns {Promise<Buffer>} The screenshot, as a JPEG file.
 * @throws {Error} When a font did not load, as when its file is not a font.
 */
const takeScreenshot = async ({ html, fonts }) => {
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage({
      viewport: { width: OG_IMAGE_WIDTH_PX, height: OG_IMAGE_HEIGHT_PX },
      // One pixel of the image per CSS pixel, whatever the screen of the machine
      deviceScaleFactor: 1,
    });
    await page.setContent(html, { waitUntil: 'networkidle' });
    await checkFontsLoaded({ page, fonts });

    return await page.screenshot({ type: 'jpeg', quality: OG_IMAGE_JPEG_QUALITY });
  } finally {
    await browser.close();
  }
};

const { sources, translations } = await loadSiteModules({
  sources: SOURCE_MODULES,
  translations: TRANSLATION_MODULES,
});
const { theme } = sources.theme;

/** @type {Record<string, string>} */
const imagePaths = sources.pages.OG_IMAGE_PATHS;
const images = Object.entries(imagePaths).map(([language, imagePath]) => ({
  language,
  fileName: join(PUBLIC_DIR, imagePath),
  texts: getHomeTexts({
    // Each module of translations exports them under the code of its language
    translations: translations[language]?.[language],
    siteUrl: sources.pages.SITE_URL,
  }),
}));
images.forEach(({ language, texts }) => {
  const missingTexts = findMissingTexts(texts);
  if (missingTexts.length > 0) {
    throw new Error(`Texts missing from the ${language} translations: ${missingTexts.join(', ')}`);
  }
});

// The web fonts of the pages, whose files the page reads as data URLs
const fontFaceStyles = sources.fonts.renderFontFaces({
  fontFaces: sources.fontFaces.FONT_FACES,
  getUrl: (/** @type {string} */ url) =>
    toDataUrl({ content: readFileSync(join(PUBLIC_DIR, url)), fileName: url }),
});
if (!fontFaceStyles) throw new Error('No web font to load in src/theme/constants.ts');

const styles = renderOgImageStyles(theme);
// The theme is read untyped: a renamed token shows as undefined
if (hasUnresolvedValue(styles)) throw new Error('A design token of the image is missing');

/** @type {{ fileName: string, file: Buffer }[]} */
const files = [];
// One after the other, so that only one Chromium runs at a time
for (const { language, fileName, texts } of images) {
  const html = renderOgImageHtml({ language, texts, styles, fontFaceStyles });
  const file = await takeScreenshot({
    html,
    fonts: listFontsInUse({ theme, fontsInUse: FONTS_IN_USE }),
  });
  if (file.length > OG_IMAGE_MAX_BYTES) {
    throw new Error(
      `${fileName} would weigh ${file.length} bytes, over ${OG_IMAGE_MAX_BYTES}: lighten the image`,
    );
  }
  files.push({ fileName, file });
}

// Written once every image is drawn, so a failure leaves none of them changed
files.forEach(({ fileName, file }) => {
  writeFileSync(fileName, file);
  console.log(
    `Wrote ${fileName}: ${OG_IMAGE_WIDTH_PX} × ${OG_IMAGE_HEIGHT_PX}, ${file.length} bytes (limit ${OG_IMAGE_MAX_BYTES})`,
  );
});

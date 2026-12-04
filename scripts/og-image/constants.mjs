// @ts-check

/** Width of the image, in pixels: with its height, the 1.91:1 ratio of Open Graph and X. */
export const OG_IMAGE_WIDTH_PX = 1200;

/** Height of the image, in pixels. */
export const OG_IMAGE_HEIGHT_PX = 630;

/**
 * Largest size of each image, in bytes: WhatsApp drops larger link preview images. The test of
 * `src/utils/pageHtml.spec.ts` checks the same limit.
 */
export const OG_IMAGE_MAX_BYTES = 300_000;

/**
 * JPEG quality of the images, from 0 to 100. In December 2026, 90 gave 49 kB for the French one
 * and 48 kB for the English one, a sixth of the limit, with no artifact visible at full size
 * around the text.
 */
export const OG_IMAGE_JPEG_QUALITY = 90;

/**
 * Fonts of the theme that the page of the image uses, with their weights, as the identity of the
 * site: the heading font for the name, in semibold, and the job title, in medium, and the mono
 * font for the city, the technologies and the domain.
 */
export const FONTS_IN_USE = [
  { font: 'heading', weights: ['medium', 'semibold'] },
  { font: 'mono', weights: ['regular'] },
];

/**
 * Modules of the site read by the script through Vite (`loadSiteModules`), which compiles their
 * TypeScript, with the translations of `TRANSLATION_MODULES` (`scripts/utils/constants.mjs`): the
 * design tokens, the web fonts of the pages and their `@font-face` rules, and the domain of the
 * site and the path of the image of each language. Paths are relative to the project root.
 */
export const SOURCE_MODULES = {
  theme: '/src/theme/theme.ts',
  fontFaces: '/src/theme/constants.ts',
  fonts: '/src/theme/utils.ts',
  pages: '/src/utils/pages.ts',
};

/**
 * The words of an escaped job title between its `<accent>` tags, which the image draws in the
 * accent color, as the identity of the site does.
 */
export const ESCAPED_ACCENT_TAGS_PATTERN = /&lt;accent&gt;(.*?)&lt;\/accent&gt;/g;

/**
 * Sizes and spacing of the image, in pixels. They are drawn for a 1200 × 630 image seen as a
 * thumbnail, larger than the identity of the site, so they are not tokens of the site.
 */
export const OG_LAYOUT = {
  /** Space on the left of the texts, and on the right of the domain. */
  sidePaddingPx: 96,
  /** Space above the badge of the city, the first of the texts. */
  contentTopPx: 92,
  /** Font size of the city, the technologies and the domain. */
  labelFontSizePx: 24,
  /** Space above and below a text in its badge or its tag. */
  badgeVerticalPaddingPx: 8,
  /** Space on each side of a text in its badge or its tag. */
  badgeHorizontalPaddingPx: 22,
  /** Side of the dot before the city. */
  dotSizePx: 14,
  /** Space between the dot and the city. */
  dotGapPx: 14,
  /** Font size of the name. */
  nameFontSizePx: 120,
  /** Space between the badge of the city and the name. */
  nameMarginTopPx: 40,
  /** Font size of the job title. */
  titleFontSizePx: 48,
  /** Space between the name and the job title. */
  titleMarginTopPx: 26,
  /** Space between the job title and the technologies. */
  stackMarginTopPx: 40,
  /** Space between two technologies. */
  stackGapPx: 12,
  /** Space under the domain, at the bottom right of the image. */
  siteBottomPx: 64,
};

// @ts-check
import {
  ESCAPED_ACCENT_TAGS_PATTERN,
  OG_IMAGE_HEIGHT_PX,
  OG_IMAGE_WIDTH_PX,
  OG_LAYOUT,
} from '../constants.mjs';
import { escapeHtml } from '../../utils/html.mjs';

/** @typedef {import('../../utils/home-texts.mjs').HomeTexts} HomeTexts */

/**
 * Design tokens of `src/theme/theme.ts` read by the image.
 * @typedef {object} OgImageTheme
 * @property {Record<string, string>} colors - Semantic colors, e.g. `accent-foreground`.
 * @property {Record<string, string>} fonts - Font stacks: `heading` and `mono`.
 * @property {Record<string, number>} fontWeights - Font weights, e.g. `semibold`.
 * @property {Record<string, string>} letterSpacings - Letter spacings, e.g. `display`.
 * @property {Record<string, number>} lineHeights - Line heights, e.g. `100`.
 * @property {Record<string, string>} radii - Corner radii, e.g. `pill`.
 * @property {Record<string, string>} borderWidths - Border widths, e.g. `thick`.
 */

/**
 * Renders the job title, its words between `<accent>` tags in the accent color, as the identity
 * of the site draws them. The rest of the title, an unclosed tag included, is escaped text.
 * @param {unknown} jobTitle - Job title, with the tags of its translation.
 * @returns {string} The escaped title, with a `<span class="accent">` per accent. Empty when the
 * value is not a string.
 * @example
 * renderJobTitle('Développeur <accent>senior</accent>');
 * // 'Développeur <span class="accent">senior</span>'
 */
export const renderJobTitle = jobTitle =>
  escapeHtml(jobTitle).replace(ESCAPED_ACCENT_TAGS_PATTERN, '<span class="accent">$1</span>');

/**
 * Renders the technologies under the job title, each in an outlined tag, as the identity of the
 * site lists them.
 * @param {unknown} technologies - Names of the technologies, in their order. A value that is not
 * an array renders nothing.
 * @returns {string} One `<li>` per technology.
 */
const renderTechnologies = technologies =>
  (Array.isArray(technologies) ? technologies : [])
    .map(technology => `<li class="technology">${escapeHtml(technology)}</li>`)
    .join('');

/**
 * Builds the style sheet of the page of the image from the design tokens of the site and the
 * sizes of {@link OG_LAYOUT}, so that a missing token shows as `undefined` in it.
 * @param {OgImageTheme} theme - Design tokens of the site.
 * @returns {string} The CSS of the page.
 * @example
 * hasUnresolvedValue(renderOgImageStyles(theme)); // false while every token exists
 */
export const renderOgImageStyles = theme => {
  const { colors, fonts, fontWeights, letterSpacings, lineHeights, radii, borderWidths } = theme;
  const badge = `
        padding: ${OG_LAYOUT.badgeVerticalPaddingPx}px ${OG_LAYOUT.badgeHorizontalPaddingPx}px;
        border: ${borderWidths.thick} solid;
        border-radius: ${radii.pill};`;

  return `
      html,
      body {
        margin: 0;
        width: ${OG_IMAGE_WIDTH_PX}px;
        height: ${OG_IMAGE_HEIGHT_PX}px;
        overflow: hidden;
      }
      body {
        position: relative;
        color: ${colors.foreground};
        background-color: ${colors.background};
        font-family: ${fonts.mono};
        font-size: ${OG_LAYOUT.labelFontSizePx}px;
        font-weight: ${fontWeights.regular};
        line-height: ${lineHeights[160]};
      }
      main {
        padding: ${OG_LAYOUT.contentTopPx}px ${OG_LAYOUT.sidePaddingPx}px 0;
      }
      .location {
        display: inline-flex;
        align-items: center;
        gap: ${OG_LAYOUT.dotGapPx}px;
        margin: 0;${badge}
        border-color: ${colors.border};
        background-color: ${colors.surface};
        color: ${colors['foreground-soft']};
      }
      .dot {
        width: ${OG_LAYOUT.dotSizePx}px;
        height: ${OG_LAYOUT.dotSizePx}px;
        border-radius: ${radii.circle};
        background-color: ${colors.accent};
      }
      .name {
        margin: ${OG_LAYOUT.nameMarginTopPx}px 0 0;
        font-family: ${fonts.heading};
        font-size: ${OG_LAYOUT.nameFontSizePx}px;
        font-weight: ${fontWeights.semibold};
        line-height: ${lineHeights[100]};
        letter-spacing: ${letterSpacings.display};
      }
      h1 {
        margin: ${OG_LAYOUT.titleMarginTopPx}px 0 0;
        font-family: ${fonts.heading};
        font-size: ${OG_LAYOUT.titleFontSizePx}px;
        font-weight: ${fontWeights.medium};
        line-height: ${lineHeights[120]};
        letter-spacing: ${letterSpacings.tight};
      }
      .accent {
        color: ${colors['accent-foreground']};
      }
      .stack {
        display: flex;
        gap: ${OG_LAYOUT.stackGapPx}px;
        margin: ${OG_LAYOUT.stackMarginTopPx}px 0 0;
        padding: 0;
        list-style: none;
      }
      .technology {${badge}
        border-color: ${colors['border-control']};
        color: ${colors['foreground-soft']};
      }
      .site {
        position: absolute;
        right: ${OG_LAYOUT.sidePaddingPx}px;
        bottom: ${OG_LAYOUT.siteBottomPx}px;
        margin: 0;
        color: ${colors['accent-foreground']};
      }
`;
};

/**
 * Parameters of {@link renderOgImageHtml}.
 * @typedef {object} RenderOgImageHtmlParams
 * @property {string} language - Code of the language of the texts, e.g. `en`, written in the
 * `lang` of the page so the browser applies its typography rules. A value that is not a string
 * leaves the language unknown (`lang=""`).
 * @property {HomeTexts} texts - Texts of the image, from `getHomeTexts`.
 * @property {string} styles - Style sheet of the page, from {@link renderOgImageStyles}.
 * @property {string} fontFaceStyles - `@font-face` rules of the web fonts of the site, their files
 * as data URLs, from `renderFontFaces` (`src/theme/utils.ts`), written in the page as they are. A
 * value that is not a string leaves the style of the fonts empty.
 */

/**
 * Builds the HTML page that Chromium screenshots to make the link preview image: the identity of
 * the site on its dark background, the city in a badge behind an accent dot, the name in large
 * letters, the job title with its accent, the main technologies in outlined tags, and the domain
 * in the accent, in the fonts and colors of the site.
 * @param {RenderOgImageHtmlParams} params
 * @returns {string} A complete HTML document, sized to the image.
 * @example
 * await page.setContent(renderOgImageHtml({ language: 'en', texts, styles, fontFaceStyles }));
 */
export const renderOgImageHtml = ({ language, texts, styles, fontFaceStyles }) => {
  const fontStyles = typeof fontFaceStyles === 'string' ? fontFaceStyles : '';

  return `<!doctype html>
<html lang="${escapeHtml(language)}">
  <head>
    <meta charset="utf-8" />
    <style>${fontStyles}</style>
    <style>${styles}</style>
  </head>
  <body>
    <main>
      <p class="location"><span class="dot" aria-hidden="true"></span>${escapeHtml(texts.location)}</p>
      <p class="name">${escapeHtml(texts.name)}</p>
      <h1>${renderJobTitle(texts.jobTitle)}</h1>
      <ul class="stack">${renderTechnologies(texts.stack)}</ul>
    </main>
    <p class="site">${escapeHtml(texts.site)}</p>
  </body>
</html>
`;
};

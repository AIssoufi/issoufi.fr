// @ts-check
import { CV_LAYOUT, CV_PAPER_FORMAT } from '../constants.mjs';

/**
 * Design tokens of `src/theme/theme.ts` read by the CV.
 * @typedef {object} CvTheme
 * @property {Record<string, string>} colors - Semantic colors, e.g. `cv-accent`.
 * @property {Record<string, string>} fonts - Font stacks: `cv`.
 * @property {Record<string, number>} fontWeights - Font weights, e.g. `bold`.
 * @property {Record<string, string>} letterSpacings - Letter spacings, e.g. `tight`.
 * @property {Record<string, number>} lineHeights - Line heights, e.g. `140`.
 */

/**
 * Builds the style sheet of the CV from the design tokens of the site and the print sizes of
 * {@link CV_LAYOUT}: the one-page A4 layout of the site owner, dark text on white paper in the
 * colors and the font that the theme keeps for the CV (`cv-*`, `fonts.cv`), with a plum for the
 * name, the technologies of the header, the section titles, the companies, the icons of the
 * contact details and the dots of the bullet points, in one column that ends with the education
 * beside the spoken languages. Ligatures are turned off, so a search for "fi" finds the text in
 * every PDF reader. A missing token shows as `undefined` in it.
 * @param {CvTheme} theme - Design tokens of the site.
 * @returns {string} The CSS of the page.
 * @example
 * hasUnresolvedValue(renderCvStyles(theme)); // false while every token exists
 */
export const renderCvStyles = theme => {
  const { colors, fonts, fontWeights, letterSpacings, lineHeights } = theme;
  // The CV prints dark text on white paper, the reverse of the site, in colors of its own
  const paper = colors['cv-paper'];
  const ink = colors['cv-ink'];

  return `
      @page {
        size: ${CV_PAPER_FORMAT};
        margin: ${CV_LAYOUT.pageMargin};
      }
      * {
        box-sizing: border-box;
      }
      html {
        background-color: ${paper};
      }
      body {
        margin: 0;
        color: ${colors['cv-ink-a80']};
        font-family: ${fonts.cv};
        font-size: ${CV_LAYOUT.bodyFontSize};
        font-weight: ${fontWeights.regular};
        line-height: ${lineHeights[125]};
        font-variant-ligatures: none;
        /* Keeps the last word of a paragraph off a line of its own. */
        text-wrap: pretty;
        -webkit-print-color-adjust: exact;
        print-color-adjust: exact;
      }
      h1,
      h2,
      h3,
      p,
      ul {
        margin: 0;
        padding: 0;
      }
      h1,
      h2,
      h3 {
        break-after: avoid;
      }
      a {
        color: inherit;
        text-decoration: none;
      }
      strong {
        color: ${ink};
        font-weight: ${fontWeights.bold};
      }
      /* The name, then the job title and the technologies on the same baseline. */
      .header-title {
        display: flex;
        flex-wrap: wrap;
        align-items: baseline;
        column-gap: ${CV_LAYOUT.nameGap};
      }
      .header {
        padding-bottom: ${CV_LAYOUT.headerMarginBottom};
      }
      .name {
        color: ${colors['cv-accent']};
        font-size: ${CV_LAYOUT.nameFontSize};
        font-weight: ${fontWeights.bold};
        line-height: ${lineHeights[120]};
        letter-spacing: ${letterSpacings.tight};
      }
      .job-title {
        color: ${ink};
        font-size: ${CV_LAYOUT.jobTitleFontSize};
        font-weight: ${fontWeights.bold};
      }
      .stack-item,
      .company-name {
        color: ${colors['cv-accent']};
      }
      .contacts {
        display: flex;
        flex-wrap: wrap;
        column-gap: ${CV_LAYOUT.contactGap};
        margin-top: ${CV_LAYOUT.itemGap};
        list-style: none;
        font-size: ${CV_LAYOUT.contactFontSize};
      }
      .contacts li {
        display: flex;
        align-items: center;
        column-gap: ${CV_LAYOUT.contactIconGap};
      }
      .icon {
        flex-shrink: 0;
        width: ${CV_LAYOUT.contactIconSize};
        height: ${CV_LAYOUT.contactIconSize};
        color: ${colors['cv-accent']};
      }
      .section {
        margin-top: ${CV_LAYOUT.sectionMarginTop};
      }
      /* A thin rule fills the rest of the line of each section title. It is drawn, so it adds no
         character to the text of the PDF. */
      .section-title {
        display: flex;
        align-items: center;
        column-gap: ${CV_LAYOUT.sectionRuleGap};
        margin-bottom: ${CV_LAYOUT.sectionTitleMarginBottom};
        color: ${colors['cv-accent']};
        font-size: ${CV_LAYOUT.sectionTitleFontSize};
        font-weight: ${fontWeights.bold};
        letter-spacing: ${letterSpacings[8]};
        text-transform: uppercase;
      }
      .section-title::after {
        content: '';
        flex: 1;
        border-top: ${CV_LAYOUT.ruleWidth} solid ${colors['cv-rule']};
      }
      .text + .text {
        margin-top: ${CV_LAYOUT.itemGap};
      }
      /* A role that fits on a page stays on one, so that a parser that reads page by page never
         parts its bullet points from its title. */
      .role {
        break-inside: avoid;
      }
      .role + .role,
      .company + .company {
        margin-top: ${CV_LAYOUT.roleGap};
      }
      .role-header {
        display: flex;
        justify-content: space-between;
        align-items: baseline;
        gap: ${CV_LAYOUT.contactGap};
        break-after: avoid;
      }
      .role-title,
      .degree {
        color: ${ink};
        font-size: ${CV_LAYOUT.roleFontSize};
        font-weight: ${fontWeights.bold};
      }
      .details,
      .period,
      .technologies {
        color: ${colors['cv-ink-a65']};
        font-size: ${CV_LAYOUT.detailsFontSize};
      }
      .period {
        flex-shrink: 0;
      }
      .role .text,
      .bullets,
      .technologies {
        margin-top: ${CV_LAYOUT.blockGap};
      }
      .bullets,
      .skills,
      .spoken-languages {
        list-style: none;
      }
      /* No element that holds text is positioned: Chromium paints a positioned one after the rest
         of its page, so the text of the PDF would read it there. The dot is drawn, so it adds no
         character to that text either. */
      .bullets li {
        padding-left: ${CV_LAYOUT.bulletIndent};
        text-indent: -${CV_LAYOUT.bulletIndent};
        break-inside: avoid;
      }
      .bullets li::before {
        content: '';
        display: inline-block;
        width: ${CV_LAYOUT.bulletDotSize};
        height: ${CV_LAYOUT.bulletDotSize};
        margin-right: calc(${CV_LAYOUT.bulletIndent} - ${CV_LAYOUT.bulletDotSize});
        border-radius: 50%;
        background-color: ${colors['cv-accent']};
        vertical-align: ${CV_LAYOUT.bulletDotRaise};
      }
      /* The categories in a column, their skills beside them. */
      .skills li {
        display: grid;
        grid-template-columns: ${CV_LAYOUT.skillCategoryWidth} 1fr;
        break-inside: avoid;
      }
      .skills li + li {
        margin-top: ${CV_LAYOUT.blockGap};
      }
      /* The education, then the spoken languages in a narrower column beside it. */
      .bottom-row {
        display: grid;
        grid-template-columns: 2fr 1fr;
        column-gap: ${CV_LAYOUT.bottomRowGap};
      }
      .degree-entry {
        break-inside: avoid;
      }
      .degree-entry + .degree-entry {
        margin-top: ${CV_LAYOUT.itemGap};
      }
`;
};

import { theme } from '../../../src/theme/theme.ts';
import { hasUnresolvedValue } from '../../utils/html.mjs';
import { CV_LAYOUT } from '../constants.mjs';
import { renderCvStyles } from './styles.mjs';

const styles = renderCvStyles(theme);

describe('renderCvStyles', () => {
  it('resolves every design token of the theme', () => {
    expect(hasUnresolvedValue(styles)).toBe(false);
  });

  it('writes in the font and the colors of the site, dark ink on white paper', () => {
    expect(styles).toContain(`font-family: ${theme.fonts.cv};`);
    expect(styles).toContain(`background-color: ${theme.colors['cv-paper']};`);
    expect(styles).toContain(`color: ${theme.colors['cv-ink']};`);
    expect(styles).toContain(`color: ${theme.colors['cv-accent']};`);
  });

  it('draws the dot of the bullet points, which adds no character to the text of the PDF', () => {
    const [dotRule] = styles.match(/\.bullets li::before \{[^}]*\}/);

    expect(styles).toMatch(/\.bullets,\s*\.skills,\s*\.spoken-languages \{\s*list-style: none;/);
    expect(dotRule).toContain("content: '';");
    expect(dotRule).toContain(`background-color: ${theme.colors['cv-accent']};`);
  });

  it('draws the rule after each section title, which adds no character to the text either', () => {
    const [ruleRule] = styles.match(/\.section-title::after \{[^}]*\}/);

    expect(ruleRule).toContain("content: '';");
    expect(ruleRule).toContain(
      `border-top: ${CV_LAYOUT.ruleWidth} solid ${theme.colors['cv-rule']};`,
    );
  });

  it('positions no element, which Chromium would paint, so read, after the rest of its page', () => {
    expect(styles).not.toMatch(/position:/);
  });

  it('keeps a role, a bullet point, a skill and a degree on one page each', () => {
    expect(styles).toMatch(/\.role \{[^}]*break-inside: avoid;/);
    expect(styles).toMatch(/\.bullets li \{[^}]*break-inside: avoid;/);
    expect(styles).toMatch(/\.skills li \{[^}]*break-inside: avoid;/);
    expect(styles).toMatch(/\.degree-entry \{[^}]*break-inside: avoid;/);
  });

  it('never leaves a heading or the header of a role at the foot of a page', () => {
    expect(styles).toMatch(/h1,\s*h2,\s*h3 \{\s*break-after: avoid;/);
    expect(styles).toMatch(/\.role-header \{[^}]*break-after: avoid;/);
  });

  it('writes the job title on the line of the name, and the contact details on one line', () => {
    expect(styles).toMatch(/\.header-title \{[^}]*align-items: baseline;/);
    expect(styles).toMatch(/\.contacts \{[^}]*display: flex;/);
  });

  it('draws no line under the header, since the title of the first section has its own', () => {
    const [headerRule] = styles.match(/\.header \{[^}]*\}/);

    expect(headerRule).not.toContain('border');
  });

  it('writes the technologies of the header and the companies in the accent color', () => {
    expect(styles).toMatch(
      new RegExp(`\\.stack-item,\\s*\\.company-name \\{\\s*color: ${theme.colors['cv-accent']};`),
    );
  });

  it('writes the period of a role on the right of its title', () => {
    expect(styles).toMatch(/\.role-header \{[^}]*justify-content: space-between;/);
  });

  it('writes the skills beside their category, and the languages beside the education', () => {
    expect(styles).toMatch(
      new RegExp(
        `\\.skills li \\{[^}]*grid-template-columns: ${CV_LAYOUT.skillCategoryWidth} 1fr;`,
      ),
    );
    expect(styles).toMatch(/\.bottom-row \{[^}]*grid-template-columns: 2fr 1fr;/);
  });

  it('keeps the last word of a paragraph off a line of its own', () => {
    expect(styles).toContain('text-wrap: pretty;');
  });

  it('aligns every text on the left, and never hyphenates a word', () => {
    expect(styles).not.toContain('text-align');
    expect(styles).not.toContain('hyphens');
  });

  it('prints on A4 paper', () => {
    expect(styles).toMatch(/@page \{\s*size: A4;/);
  });

  it('turns off ligatures, so that a search for "fi" finds the text in every reader', () => {
    expect(styles).toContain('font-variant-ligatures: none;');
  });

  it.each([
    ['a missing color', { colors: { ...theme.colors, 'cv-ink-a80': undefined } }],
    ['missing line heights', { lineHeights: {} }],
    ['missing font weights', { fontWeights: {} }],
  ])('shows %s as an unresolved value', (_case, overrides) => {
    expect(hasUnresolvedValue(renderCvStyles({ ...theme, ...overrides }))).toBe(true);
  });
});

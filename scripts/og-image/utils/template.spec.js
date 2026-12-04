import { en } from '../../../src/i18n/en.ts';
import { fr } from '../../../src/i18n/fr.ts';
import { NON_BREAKING_SPACE } from '../../../src/pages/Home/SplitWords/constants.ts';
import { theme } from '../../../src/theme/theme.ts';
import { SITE_URL } from '../../../src/utils/pages.ts';
import { getFirstFontFamily, listFontsInUse } from '../../utils/fonts.mjs';
import { getHomeTexts } from '../../utils/home-texts.mjs';
import { hasUnresolvedValue } from '../../utils/html.mjs';
import { FONTS_IN_USE, TECHNOLOGY_SEPARATOR } from '../constants.mjs';
import { renderOgImageHtml, renderOgImageStyles } from './template.mjs';

const texts = getHomeTexts({ translations: fr, siteUrl: SITE_URL });
const styles = renderOgImageStyles(theme);
const params = {
  language: 'fr',
  texts,
  styles,
  backgroundImageUrl: 'data:image/webp;base64,UklGR',
  fontFaceStyles:
    "@font-face { font-family: 'Montserrat'; src: url('data:font/woff2;base64,d09G'); }",
  particlesSvg: '<svg id="particles"></svg>',
};

/** Parses the rendered page, to query it like a browser does. */
const renderDocument = (overrides = {}) =>
  new DOMParser().parseFromString(renderOgImageHtml({ ...params, ...overrides }), 'text/html');

describe('renderOgImageStyles', () => {
  it('sizes the page to the image', () => {
    expect(styles).toContain('width: 1200px;');
    expect(styles).toContain('height: 630px;');
  });

  it('uses the fonts, colors, line heights, radius and glow of the theme', () => {
    expect(styles).toContain(`font-family: ${theme.fonts.body};`);
    expect(styles).toContain(`font-family: ${theme.fonts.display};`);
    expect(styles).toContain(`background-color: ${theme.colors['shade-a80']};`);
    expect(styles).toContain(`color: ${theme.colors['accent-soft']};`);
    expect(styles).toContain(`color: ${theme.colors['foreground-secondary']};`);
    expect(styles).toContain(`background-color: ${theme.colors.accent};`);
    expect(styles).toContain(`line-height: ${theme.lineHeights[120]};`);
    expect(styles).toContain(`border-radius: ${theme.radii.pill};`);
    expect(styles).toContain(`box-shadow: ${theme.shadows.accentGlowStrong};`);
  });

  it('resolves every token of the theme of the site', () => {
    expect(hasUnresolvedValue(styles)).toBe(false);
  });

  it.each([
    ['a renamed shadow', { shadows: {} }],
    ['a missing color', { colors: { ...theme.colors, 'shade-a80': undefined } }],
    ['missing line heights', { lineHeights: {} }],
  ])('shows %s as an unresolved value', (_, overrides) => {
    expect(hasUnresolvedValue(renderOgImageStyles({ ...theme, ...overrides }))).toBe(true);
  });

  it('only uses font weights that the font check loads', () => {
    const weights = [...styles.matchAll(/font-weight: (\d+);/g)].map(([, weight]) => weight);
    const checkedFonts = listFontsInUse({ theme, fontsInUse: FONTS_IN_USE });
    const bodyFamily = getFirstFontFamily(theme.fonts.body);

    expect(weights.length).toBeGreaterThan(0);
    weights.forEach(weight => expect(checkedFonts).toContain(`${weight} 16px "${bodyFamily}"`));
  });

  it('leaves the background photo to the page', () => {
    expect(styles).not.toContain('url(');
  });
});

describe('renderOgImageHtml', () => {
  it('starts an HTML document with the web fonts, then the style sheet', () => {
    const html = renderOgImageHtml(params);
    const styleSheets = [...renderDocument().querySelectorAll('head style')];

    expect(html).toMatch(/^<!doctype html>/);
    expect(styleSheets.map(({ textContent }) => textContent)).toEqual([
      params.fontFaceStyles,
      styles,
    ]);
  });

  it('loads nothing from another site, the fonts included', () => {
    const page = renderDocument();

    expect(page.querySelector('link')).toBeNull();
    expect(renderOgImageHtml(params)).not.toMatch(/https?:\/\//);
  });

  it('writes every text of the home page', () => {
    const page = renderDocument();

    expect(page.querySelector('.logo').textContent).toBe('AI');
    expect(page.querySelector('.name').textContent).toBe('ADAM Issoufi');
    expect(page.querySelector('h1').textContent).toBe('Développeur Fullstack');
    expect(page.querySelector('.stack').textContent).toBe(
      `Node.js${TECHNOLOGY_SEPARATOR} TypeScript${TECHNOLOGY_SEPARATOR} React`,
    );
    expect(page.querySelector('.subtitle').textContent).toBe(
      `SaaS, site e-commerce, site vitrine et design${NON_BREAKING_SPACE}system`,
    );
    expect(page.querySelector('.site').textContent).toBe('issoufi.fr');
  });

  it('writes the texts of the home page in English', () => {
    const page = renderDocument({
      language: 'en',
      texts: getHomeTexts({ translations: en, siteUrl: SITE_URL }),
    });

    expect(page.querySelector('.name').textContent).toBe('ADAM Issoufi');
    expect(page.querySelector('h1').textContent).toBe('Fullstack Developer');
    expect(page.querySelector('.subtitle').textContent).toBe(
      `SaaS, e-commerce sites, showcase sites and design${NON_BREAKING_SPACE}systems`,
    );
  });

  it.each(['fr', 'en'])('names the language %s of the texts', language => {
    expect(renderDocument({ language }).documentElement.lang).toBe(language);
  });

  it.each([undefined, null, 42, {}])(
    'leaves the language unknown when it is %j, not a string',
    language => {
      const html = renderOgImageHtml({ ...params, language });

      expect(html).toContain('<html lang="">');
    },
  );

  it('escapes the language, so it cannot break the page', () => {
    const page = renderDocument({ language: 'en"><script>' });

    expect(page.documentElement.lang).toBe('en"><script>');
    expect(page.querySelector('script')).toBeNull();
  });

  it('writes each technology under the job title, in the order of the home page', () => {
    const technologies = [...renderDocument().querySelectorAll('.stack .technology')];

    expect(technologies.map(({ textContent }) => textContent)).toEqual([
      'Node.js',
      'TypeScript',
      'React',
    ]);
  });

  it('separates the technologies with dots that screen readers skip', () => {
    const separators = [...renderDocument().querySelectorAll('.stack .separator')];

    expect(separators).toHaveLength(2);
    separators.forEach(separator => {
      expect(separator.textContent).toBe(TECHNOLOGY_SEPARATOR);
      expect(separator.getAttribute('aria-hidden')).toBe('true');
    });
  });

  it('writes a single technology without separator', () => {
    const page = renderDocument({ texts: { ...texts, stack: ['React'] } });

    expect(page.querySelector('.stack').textContent).toBe('React');
    expect(page.querySelector('.separator')).toBeNull();
  });

  it.each([[[]], [undefined], [null], ['React'], [{}]])(
    'leaves the line of technologies empty when they are %j',
    stack => {
      const page = renderDocument({ texts: { ...texts, stack } });

      expect(page.querySelector('.stack').textContent).toBe('');
    },
  );

  it('freezes the shimmer of each word of the job title where the first image had it', () => {
    const words = [...renderDocument().querySelectorAll('h1 .word')];

    expect(words.map(({ textContent }) => textContent)).toEqual(['Développeur', 'Fullstack']);
    expect(words.map(word => word.style.backgroundPositionX)).toEqual(['-25%', '52%']);
  });

  it('keeps the shimmer away from the words after the second one', () => {
    const page = renderDocument({ texts: { ...texts, jobTitle: 'One Two Three Four' } });
    const positions = [...page.querySelectorAll('h1 .word')].map(
      word => word.style.backgroundPositionX,
    );

    expect(positions.slice(2)).toEqual(['-25%', '-25%']);
  });

  it.each([undefined, null, 42, {}])(
    'leaves the style of the fonts empty when it is %j, not a string',
    fontFaceStyles => {
      const [fontStyle] = renderDocument({ fontFaceStyles }).querySelectorAll('head style');

      expect(fontStyle.textContent).toBe('');
    },
  );

  it('shows the background photo', () => {
    const page = renderDocument();

    expect(page.body.style.backgroundImage).toBe(`url("${params.backgroundImageUrl}")`);
  });

  it('draws the particles above the darkened photo and under the texts', () => {
    const layers = [...renderDocument().body.children].map(element => element.className);

    expect(layers).toEqual(['layer shade', 'layer', 'logo', 'layer']);
    expect(renderDocument().querySelector('#particles')).not.toBeNull();
  });

  it('escapes the texts, so a translation cannot break the page', () => {
    const page = renderDocument({
      texts: {
        ...texts,
        subtitle: '<img src=x onerror=alert(1)> & co',
        name: 'A "quoted" name',
        stack: ['<b>Node.js</b>', 'C & C++'],
      },
    });

    expect(page.querySelector('.subtitle').textContent).toBe('<img src=x onerror=alert(1)> & co');
    expect(page.querySelector('.subtitle img')).toBeNull();
    expect(page.querySelector('.name').textContent).toBe('A "quoted" name');
    expect(
      [...page.querySelectorAll('.stack .technology')].map(({ textContent }) => textContent),
    ).toEqual(['<b>Node.js</b>', 'C & C++']);
    expect(page.querySelector('.stack b')).toBeNull();
  });

  it('escapes the URL of the background photo', () => {
    const page = renderDocument({ backgroundImageUrl: 'data:image/webp;base64,A\')"><script>' });

    expect(page.querySelector('script')).toBeNull();
  });
});

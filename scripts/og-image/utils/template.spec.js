import { en } from '../../../src/i18n/en.ts';
import { fr } from '../../../src/i18n/fr.ts';
import { theme } from '../../../src/theme/theme.ts';
import { SITE_URL } from '../../../src/utils/pages.ts';
import { getFirstFontFamily, listFontsInUse } from '../../utils/fonts.mjs';
import { getHomeTexts } from '../../utils/home-texts.mjs';
import { hasUnresolvedValue } from '../../utils/html.mjs';
import { FONTS_IN_USE } from '../constants.mjs';
import { renderJobTitle, renderOgImageHtml, renderOgImageStyles } from './template.mjs';

const texts = getHomeTexts({ translations: fr, siteUrl: SITE_URL });
const styles = renderOgImageStyles(theme);
const params = {
  language: 'fr',
  texts,
  styles,
  fontFaceStyles: "@font-face { font-family: 'Inter'; src: url('data:font/woff2;base64,d09G'); }",
};

/** Parses the rendered page, to query it like a browser does. */
const renderDocument = (overrides = {}) =>
  new DOMParser().parseFromString(renderOgImageHtml({ ...params, ...overrides }), 'text/html');

/** Text of each element of the page that the selector finds, in order. */
const getTexts = ({ page, selector }) =>
  [...page.querySelectorAll(selector)].map(({ textContent }) => textContent);

/** Families that the style sheet writes, and the weights that it writes with each of them. */
const FONT_RULE_PATTERN = /font-family: ([^;]+);(?:\s+font-size: [^;]+;)?\s+font-weight: (\d+);/g;

describe('renderJobTitle', () => {
  it('draws the words between the accent tags in the accent', () => {
    expect(renderJobTitle('Développeur fullstack <accent>senior</accent>')).toBe(
      'Développeur fullstack <span class="accent">senior</span>',
    );
  });

  it('draws every accent of the title', () => {
    expect(renderJobTitle('<accent>A</accent> b <accent>c d</accent>')).toBe(
      '<span class="accent">A</span> b <span class="accent">c d</span>',
    );
  });

  it('writes a title without accent as it is', () => {
    expect(renderJobTitle('Fullstack developer')).toBe('Fullstack developer');
  });

  it.each([
    ['an unclosed tag', 'Développeur <accent>senior', 'Développeur &lt;accent&gt;senior'],
    ['another tag', '<b>senior</b>', '&lt;b&gt;senior&lt;/b&gt;'],
    [
      'markup inside the accent',
      '<accent><img src=x></accent>',
      '<span class="accent">&lt;img src=x&gt;</span>',
    ],
  ])('escapes %s', (_, jobTitle, expected) => {
    expect(renderJobTitle(jobTitle)).toBe(expected);
  });

  it.each([undefined, null, 42, {}])('writes nothing for %j, not a string', jobTitle => {
    expect(renderJobTitle(jobTitle)).toBe('');
  });
});

describe('renderOgImageStyles', () => {
  it('sizes the page to the image', () => {
    expect(styles).toContain('width: 1200px;');
    expect(styles).toContain('height: 630px;');
  });

  it('draws the identity in the fonts, colors, radii and borders of the theme', () => {
    expect(styles).toContain(`font-family: ${theme.fonts.heading};`);
    expect(styles).toContain(`font-family: ${theme.fonts.mono};`);
    expect(styles).toContain(`background-color: ${theme.colors.background};`);
    expect(styles).toContain(`color: ${theme.colors.foreground};`);
    expect(styles).toContain(`color: ${theme.colors['foreground-soft']};`);
    expect(styles).toContain(`color: ${theme.colors['accent-foreground']};`);
    expect(styles).toContain(`background-color: ${theme.colors.accent};`);
    expect(styles).toContain(`letter-spacing: ${theme.letterSpacings.display};`);
    expect(styles).toContain(`border-radius: ${theme.radii.pill};`);
    expect(styles).toContain(`border: ${theme.borderWidths.thick} solid;`);
  });

  it('resolves every token of the theme of the site', () => {
    expect(hasUnresolvedValue(styles)).toBe(false);
  });

  it.each([
    ['a renamed radius', { radii: {} }],
    ['a missing color', { colors: { ...theme.colors, 'accent-foreground': undefined } }],
    ['missing line heights', { lineHeights: {} }],
    ['missing border widths', { borderWidths: {} }],
  ])('shows %s as an unresolved value', (_, overrides) => {
    expect(hasUnresolvedValue(renderOgImageStyles({ ...theme, ...overrides }))).toBe(true);
  });

  it('only uses the fonts and weights that the font check loads', () => {
    const fonts = [...styles.matchAll(FONT_RULE_PATTERN)];
    const checkedFonts = listFontsInUse({ theme, fontsInUse: FONTS_IN_USE });

    expect(fonts).toHaveLength(3);
    fonts.forEach(([, stack, weight]) => {
      expect(checkedFonts).toContain(`${weight} 16px "${getFirstFontFamily(stack)}"`);
    });
  });

  it('loads no file, which the page could not reach', () => {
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

  it('writes every text of the identity, in its order', () => {
    const page = renderDocument();

    expect(getTexts({ page, selector: '.location, .name, h1, .technology, .site' })).toEqual([
      'Paris, France',
      'Issoufi ADAM',
      'Développeur fullstack senior',
      'Node.js',
      'TypeScript',
      'React',
      'issoufi.fr',
    ]);
  });

  it('draws the accent of the job title in the accent color', () => {
    expect(getTexts({ page: renderDocument(), selector: 'h1 .accent' })).toEqual(['senior']);
  });

  it('writes the texts of the identity in English', () => {
    const page = renderDocument({
      language: 'en',
      texts: getHomeTexts({ translations: en, siteUrl: SITE_URL }),
    });

    expect(page.querySelector('h1').textContent).toBe('Senior fullstack developer');
    expect(getTexts({ page, selector: 'h1 .accent' })).toEqual(['Senior']);
  });

  it('hides the dot before the city from screen readers', () => {
    const dot = renderDocument().querySelector('.location .dot');

    expect(dot.getAttribute('aria-hidden')).toBe('true');
    expect(dot.textContent).toBe('');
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

  it('writes each technology in a tag, in the order of the site', () => {
    expect(getTexts({ page: renderDocument(), selector: '.stack .technology' })).toEqual([
      'Node.js',
      'TypeScript',
      'React',
    ]);
  });

  it.each([[[]], [undefined], [null], ['React'], [{}]])(
    'writes no technology when they are %j',
    stack => {
      const page = renderDocument({ texts: { ...texts, stack } });

      expect(page.querySelector('.stack').children).toHaveLength(0);
    },
  );

  it.each([undefined, null, 42, {}])(
    'leaves the style of the fonts empty when it is %j, not a string',
    fontFaceStyles => {
      const [fontStyle] = renderDocument({ fontFaceStyles }).querySelectorAll('head style');

      expect(fontStyle.textContent).toBe('');
    },
  );

  it('escapes the texts, so a translation cannot break the page', () => {
    const page = renderDocument({
      texts: {
        ...texts,
        location: '<img src=x onerror=alert(1)> & co',
        name: 'A "quoted" name',
        jobTitle: '<script>x</script> <accent><b>bold</b></accent>',
        stack: ['<b>Node.js</b>', 'C & C++'],
      },
    });

    expect(page.querySelector('.location').textContent).toBe('<img src=x onerror=alert(1)> & co');
    expect(page.querySelector('img')).toBeNull();
    expect(page.querySelector('script')).toBeNull();
    expect(page.querySelector('b')).toBeNull();
    expect(page.querySelector('.name').textContent).toBe('A "quoted" name');
    expect(page.querySelector('h1').textContent).toBe('<script>x</script> <b>bold</b>');
    expect(getTexts({ page, selector: '.stack .technology' })).toEqual([
      '<b>Node.js</b>',
      'C & C++',
    ]);
  });
});

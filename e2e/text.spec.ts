import { describeSmallTexts, enlargeTexts, listDrawnTexts } from './text.ts';

/** Makes each element in the list visible to `checkVisibility`, which jsdom does not implement. */
const stubVisibility = (visibility: Map<Element, boolean>) => {
  Object.defineProperty(Element.prototype, 'checkVisibility', {
    configurable: true,
    value(this: Element) {
      return visibility.get(this) ?? true;
    },
  });
};

describe('listDrawnTexts', () => {
  afterEach(() => {
    document.body.innerHTML = '';
    delete (Element.prototype as Partial<Element>).checkVisibility;
  });

  it('lists each text with the font size it is drawn in, without its spaces', () => {
    document.body.innerHTML = `
      <p style="font-size: 15px">  Accueil  </p>
      <span style="font-size: 12px">build v1.1.0</span>
    `;
    stubVisibility(new Map());

    expect(listDrawnTexts(document.body)).toEqual([
      { text: 'Accueil', fontSizePx: 15 },
      { text: 'build v1.1.0', fontSizePx: 12 },
    ]);
  });

  it('leaves out the texts holding only spaces and those of hidden elements', () => {
    document.body.innerHTML = `
      <p style="font-size: 15px"> </p>
      <nav style="font-size: 28px">Projets</nav>
      <span style="font-size: 11px">FR</span>
    `;
    stubVisibility(new Map([[document.querySelector('nav') as Element, false]]));

    expect(listDrawnTexts(document.body)).toEqual([{ text: 'FR', fontSizePx: 11 }]);
  });

  it('asks the browser whether a text is visible, its visibility property included', () => {
    document.body.innerHTML = '<p>Accueil</p>';
    const checkVisibility = vi.fn(() => true);
    Object.defineProperty(Element.prototype, 'checkVisibility', {
      configurable: true,
      value: checkVisibility,
    });

    listDrawnTexts(document.body);

    expect(checkVisibility).toHaveBeenCalledWith({ visibilityProperty: true });
  });

  it('lists nothing in an element without text', () => {
    stubVisibility(new Map());

    expect(listDrawnTexts(document.body)).toEqual([]);
  });

  it('leaves out a text without a parent element, as in a fragment given as the root', () => {
    const fragment = document.createRange().createContextualFragment('Accueil<p>Projets</p>');
    stubVisibility(new Map());

    const texts = listDrawnTexts(fragment);

    expect(texts.map(({ text }) => text)).toEqual(['Projets']);
  });
});

describe('describeSmallTexts', () => {
  const texts = [
    { text: 'build v1.1.0', fontSizePx: 11 },
    { text: 'React.js', fontSizePx: 11 },
    { text: 'React.js', fontSizePx: 11 },
    { text: 'FR', fontSizePx: 12 },
    { text: 'Accueil', fontSizePx: 15 },
  ];

  it('describes each text under the smallest size once, keeping those at the size itself', () => {
    expect(describeSmallTexts({ texts, minFontSizePx: 12 })).toEqual([
      '11px: build v1.1.0',
      '11px: React.js',
    ]);
  });

  it('describes nothing when every text reaches the smallest size', () => {
    expect(describeSmallTexts({ texts, minFontSizePx: 11 })).toEqual([]);
  });

  it('counts a text whose font size is not a number as small, so a broken measure fails', () => {
    expect(
      describeSmallTexts({
        texts: [{ text: 'Accueil', fontSizePx: Number.NaN }],
        minFontSizePx: 12,
      }),
    ).toEqual(['NaNpx: Accueil']);
  });

  it('counts every text as small without a smallest size that is a number', () => {
    const [firstText] = texts;

    expect(describeSmallTexts({ texts: [firstText] })).toEqual(['11px: build v1.1.0']);
    expect(describeSmallTexts({ texts: [firstText], minFontSizePx: Number.NaN })).toEqual([
      '11px: build v1.1.0',
    ]);
  });

  it.each([
    ['no params', undefined],
    ['no texts', { minFontSizePx: 12 }],
    ['null texts', { texts: null, minFontSizePx: 12 }],
    ['texts that are not an array', { texts: 'Accueil', minFontSizePx: 12 }],
  ])('describes nothing with %s', (_case, params) => {
    expect(describeSmallTexts(params as never)).toEqual([]);
  });
});

describe('enlargeTexts', () => {
  afterEach(() => {
    document.body.innerHTML = '';
  });

  /** Renders a block with a text inside it, then gives both. */
  const renderBlock = (html: string) => {
    document.body.innerHTML = html;
    const block = document.body.firstElementChild as HTMLElement;
    return { block, text: block.firstElementChild as HTMLElement };
  };

  it('multiplies the font size and the line height of the element and of its content', () => {
    const { block, text } = renderBlock(
      '<div style="font-size: 16px; line-height: 24px"><p style="font-size: 12px; line-height: 18px">Fanal</p></div>',
    );

    enlargeTexts(block, 2);

    expect(block).toHaveStyle({ fontSize: '32px', lineHeight: '48px' });
    expect(text).toHaveStyle({ fontSize: '24px', lineHeight: '36px' });
  });

  it('enlarges once a text that takes the size of its parent', () => {
    const { block, text } = renderBlock('<div style="font-size: 16px"><p>Fanal</p></div>');

    enlargeTexts(block, 2);

    expect(text).toHaveStyle({ fontSize: '32px' });
  });

  it('leaves a normal line height as it is, since it follows the font size', () => {
    const { block } = renderBlock('<div style="font-size: 16px; line-height: normal"></div>');

    enlargeTexts(block, 2);

    expect(block.style.fontSize).toBe('32px');
    expect(block.style.lineHeight).toBe('normal');
  });
});

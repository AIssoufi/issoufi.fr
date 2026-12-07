import { createElement } from 'react';

import { RICH_TEXT_TAG_PATTERN } from './constants.ts';
import { getTagElement, parseRichText } from './utils.ts';

describe('parseRichText', () => {
  it('keeps a text without tags as one plain part', () => {
    expect(parseRichText('Paris, France')).toEqual([{ text: 'Paris, France', offset: 0 }]);
  });

  it('sets the content of a tag at the end apart', () => {
    expect(parseRichText('Développeur fullstack <accent>senior</accent>')).toEqual([
      { text: 'Développeur fullstack ', offset: 0 },
      { text: 'senior', tag: 'accent', offset: 22 },
    ]);
  });

  it('splits several tags and the text between them, in order', () => {
    expect(parseRichText('<highlight>Node.js</highlight> et <accent>React</accent>.')).toEqual([
      { text: 'Node.js', tag: 'highlight', offset: 0 },
      { text: ' et ', offset: 30 },
      { text: 'React', tag: 'accent', offset: 34 },
      { text: '.', offset: 56 },
    ]);
  });

  it('splits two tags that follow each other without plain text between them', () => {
    expect(parseRichText('<accent>a</accent><highlight>b</highlight>')).toEqual([
      { text: 'a', tag: 'accent', offset: 0 },
      { text: 'b', tag: 'highlight', offset: 18 },
    ]);
  });

  it('keeps the values that t already filled in', () => {
    expect(parseRichText('cela fait <highlight>9 ans</highlight>')).toEqual([
      { text: 'cela fait ', offset: 0 },
      { text: '9 ans', tag: 'highlight', offset: 10 },
    ]);
  });

  it('keeps an empty tag as an empty part', () => {
    expect(parseRichText('a<accent></accent>b')).toEqual([
      { text: 'a', offset: 0 },
      { text: '', tag: 'accent', offset: 1 },
      { text: 'b', offset: 18 },
    ]);
  });

  it('sets apart the inner tag of a nested one, and keeps the outer tags as text', () => {
    expect(parseRichText('<accent><highlight>x</highlight></accent>')).toEqual([
      { text: '<accent>', offset: 0 },
      { text: 'x', tag: 'highlight', offset: 8 },
      { text: '</accent>', offset: 32 },
    ]);
  });

  it.each([
    ['an unclosed tag', 'Développeur <accent>senior'],
    ['a tag closed by another one', '<accent>senior</highlight>'],
    ['a lone closing tag', 'senior</accent>'],
    ['a lone angle bracket', 'a < b et b > a'],
    ['a tag name starting with a digit', '<1>senior</1>'],
    ['a tag name with a hyphen', '<my-tag>senior</my-tag>'],
    ['a tag with an attribute', '<accent class="x">senior</accent>'],
  ])('keeps %s as plain text', (_case, text) => {
    expect(parseRichText(text)).toEqual([{ text, offset: 0 }]);
  });

  it.each([
    ['an empty string', ''],
    ['undefined', undefined],
    ['null', null],
    ['a number', 42],
    ['an array holding a text', ['<accent>senior</accent>']],
    ['an object', { text: 'senior' }],
  ])('returns no part for %s', (_case, text) => {
    expect(parseRichText(text)).toEqual([]);
  });

  it('gives the same parts on each call, since matchAll never moves the shared pattern', () => {
    const text = 'Développeur fullstack <accent>senior</accent>';

    const first = parseRichText(text);

    expect(parseRichText(text)).toEqual(first);
    expect(RICH_TEXT_TAG_PATTERN.lastIndex).toBe(0);
  });
});

describe('getTagElement', () => {
  const accent = createElement('strong');

  it('finds the element of a tag', () => {
    expect(getTagElement({ tags: { accent }, tag: 'accent' })).toBe(accent);
  });

  it.each([
    ['a tag that has none', { tags: { accent }, tag: 'highlight' }],
    ['no tag', { tags: { accent } }],
    ['an empty tag name', { tags: { accent }, tag: '' }],
    ['no tags', { tag: 'accent' }],
    ['null tags', { tags: null, tag: 'accent' }],
    ['tags given as a text', { tags: 'accent', tag: 'accent' }],
    [
      'a value that is a component, not an element',
      { tags: { accent: () => null }, tag: 'accent' },
    ],
    ['a value that is a text', { tags: { accent: 'strong' }, tag: 'accent' }],
    ['a null value', { tags: { accent: null }, tag: 'accent' }],
    ['a name of the prototype of an object', { tags: { accent }, tag: 'toString' }],
    ['the prototype itself', { tags: { accent }, tag: '__proto__' }],
  ])('finds nothing for %s', (_case, params) => {
    expect(getTagElement(params)).toBeUndefined();
  });

  it('finds nothing without parameters', () => {
    expect(getTagElement()).toBeUndefined();
  });
});

import { isNonBlankString, listUniqueNonBlankStrings, removeTranslationTags } from './strings.ts';

describe('isNonBlankString', () => {
  it.each(['/home.webp', 'a', ' padded ', '\tx\n'])('is true for %j', value => {
    expect(isNonBlankString(value)).toBe(true);
  });

  it.each(['', ' ', ' \t\n\r'])('is false for the blank string %j', value => {
    expect(isNonBlankString(value)).toBe(false);
  });

  it.each([undefined, null, 0, 42, NaN, true, {}, ['/home.webp'], () => 'a'])(
    'is false for %j, which is not a string',
    value => {
      expect(isNonBlankString(value)).toBe(false);
    },
  );
});

describe('listUniqueNonBlankStrings', () => {
  it('keeps the names in order', () => {
    expect(listUniqueNonBlankStrings(['React.js', 'TypeScript', 'Vite'])).toEqual([
      'React.js',
      'TypeScript',
      'Vite',
    ]);
  });

  it('keeps each name once, so the keys of their items stay unique', () => {
    expect(listUniqueNonBlankStrings(['React.js', 'Vite', 'React.js'])).toEqual([
      'React.js',
      'Vite',
    ]);
  });

  it('skips the entries that are not names', () => {
    expect(
      listUniqueNonBlankStrings([
        'React.js',
        '',
        '   ',
        42,
        null,
        undefined,
        { name: 'Vite' },
        ['Vite'],
      ]),
    ).toEqual(['React.js']);
  });

  it.each([
    ['an empty list', []],
    ['a name written without its brackets', 'React.js'],
    ['an empty string', ''],
    ['an object', { 0: 'React.js', length: 1 }],
    ['a number', 3],
    ['null', null],
    ['nothing', undefined],
  ])('lists no name for %s', (_case, values) => {
    expect(listUniqueNonBlankStrings(values)).toEqual([]);
  });
});

describe('removeTranslationTags', () => {
  it.each([
    ['Développeur fullstack <accent>senior</accent>', 'Développeur fullstack senior'],
    ['<accent>Senior</accent> fullstack developer', 'Senior fullstack developer'],
    ['<highlight>Node.js</highlight> et <accent>React</accent>', 'Node.js et React'],
    ['No tags', 'No tags'],
    ['1 < 2 > 0', '1 < 2 > 0'],
    ['', ''],
  ])('reads %j as %j', (text, expected) => {
    expect(removeTranslationTags(text)).toBe(expected);
  });

  it.each([
    ['<scr<accent>ipt>alert(1)</scr</accent>ipt>', 'alert(1)'],
    ['<ac<ac<b>cent>cent>Senior</accent>', 'Senior'],
  ])('leaves no tag in %j, whose tags form new ones once the inner ones go', (text, expected) => {
    expect(removeTranslationTags(text)).toBe(expected);
  });

  it.each([undefined, null, 42, {}])('reads %j as an empty text', value => {
    expect(removeTranslationTags(value)).toBe('');
  });
});

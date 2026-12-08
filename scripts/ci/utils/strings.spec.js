import { isNonEmptyString } from './strings.mjs';

describe('isNonEmptyString', () => {
  it.each(['a', ' ', 'robots.txt', 'en/manifest.webmanifest', '0', 'false'])(
    'accepts the string %o',
    value => {
      expect(isNonEmptyString(value)).toBe(true);
    },
  );

  it.each([
    '',
    undefined,
    null,
    0,
    42,
    NaN,
    false,
    true,
    [],
    ['robots.txt'],
    {},
    { name: 'robots.txt' },
    new String('robots.txt'),
  ])('rejects %o', value => {
    expect(isNonEmptyString(value)).toBe(false);
  });
});

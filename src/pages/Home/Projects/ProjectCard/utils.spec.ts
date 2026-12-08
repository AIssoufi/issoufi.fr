import { theme } from '../../../../theme/index.ts';
import { getThumbnailSizes, getThumbnailSources, halfOf, wholeOf } from './utils.ts';

const { screens, sizes, space } = theme;

describe('getThumbnailSources', () => {
  const NARROW = { url: '/chess-480.webp', width: 480, height: 300 };
  const MEDIUM = { url: '/chess-720.webp', width: 720, height: 450 };
  const WIDE = { url: '/chess-960.webp', width: 960, height: 600 };

  it('names every file with its width, from the narrowest, and gives the widest as the src', () => {
    expect(getThumbnailSources([NARROW, MEDIUM, WIDE])).toEqual({
      src: '/chess-960.webp',
      srcSet: '/chess-480.webp 480w, /chess-720.webp 720w, /chess-960.webp 960w',
      width: 960,
      height: 600,
    });
  });

  it('orders the files by width, whatever their order in the data', () => {
    expect(getThumbnailSources([WIDE, NARROW, MEDIUM])?.srcSet).toBe(
      '/chess-480.webp 480w, /chess-720.webp 720w, /chess-960.webp 960w',
    );
  });

  it('takes a single file', () => {
    expect(getThumbnailSources([NARROW])).toEqual({
      src: '/chess-480.webp',
      srcSet: '/chess-480.webp 480w',
      width: 480,
      height: 300,
    });
  });

  it('keeps the first file of a width that a srcset cannot hold twice', () => {
    const copy = { url: '/copy-480.webp', width: 480, height: 300 };

    expect(getThumbnailSources([NARROW, copy, WIDE])?.srcSet).toBe(
      '/chess-480.webp 480w, /chess-960.webp 960w',
    );
  });

  it.each([
    ['without a url', { width: 960, height: 600 }],
    ['with an empty url', { url: '', width: 960, height: 600 }],
    ['with a blank url', { url: '  ', width: 960, height: 600 }],
    ['with a url holding a space', { url: '/chess 960.webp', width: 960, height: 600 }],
    ['with a url that is not a string', { url: 960, width: 960, height: 600 }],
    ['without a width', { url: '/chess-960.webp', height: 600 }],
    ['with a width of zero', { url: '/chess-960.webp', width: 0, height: 600 }],
    ['with a negative width', { url: '/chess-960.webp', width: -960, height: 600 }],
    ['with a fractional width', { url: '/chess-960.webp', width: 960.5, height: 600 }],
    ['with a width written as text', { url: '/chess-960.webp', width: '960', height: 600 }],
    ['with an infinite width', { url: '/chess-960.webp', width: Infinity, height: 600 }],
    ['with a width that is not a number', { url: '/chess-960.webp', width: NaN, height: 600 }],
    ['without a height', { url: '/chess-960.webp', width: 960 }],
    ['with a height of zero', { url: '/chess-960.webp', width: 960, height: 0 }],
    ['that is null', null],
    ['that is a text', '/chess-960.webp'],
    ['that is a list', ['/chess-960.webp', 960, 600]],
  ])('leaves out a file %s', (_case, file) => {
    expect(getThumbnailSources([NARROW, file])).toEqual(getThumbnailSources([NARROW]));
  });

  it.each([undefined, null, [], [null], '/chess-960.webp', 42, {}, { 0: WIDE, length: 1 }])(
    'gives no sources for %j, which holds no valid file',
    files => {
      expect(getThumbnailSources(files)).toBeUndefined();
    },
  );
});

describe('halfOf', () => {
  it('halves the row less the gap between two cards', () => {
    expect(halfOf('100vw')).toBe(`calc((100vw - ${space['card-gap']}) / 2)`);
  });

  it('keeps the expression of the row whole inside its own parentheses', () => {
    expect(halfOf('100vw - 2 * 48px')).toBe(`calc((100vw - 2 * 48px - ${space['card-gap']}) / 2)`);
  });
});

describe('wholeOf', () => {
  it('gives the whole row, in a calc() that sizes reads', () => {
    expect(wholeOf('100vw - 2 * 48px')).toBe('calc(100vw - 2 * 48px)');
  });
});

describe('getThumbnailSizes', () => {
  /** The conditions and widths of a `sizes`, one entry per comma that separates them. */
  const splitSizes = (value: string) => value.split(/, (?=\(min-width|calc\(100vw)/);

  it('gives a width from the widest screen to a phone, the last without a condition', () => {
    const entries = splitSizes(getThumbnailSizes(wholeOf));

    expect(entries).toHaveLength(5);
    expect(entries[0]).toMatch(new RegExp(`^\\(min-width: ${sizes.container}\\) `));
    expect(entries[1]).toMatch(new RegExp(`^\\(min-width: ${screens.desktop}\\) `));
    expect(entries[2]).toMatch(new RegExp(`^\\(min-width: ${screens.desktop}\\) `));
    expect(entries[3]).toBe(
      `(min-width: ${screens.tablet}) calc(100vw - 2 * ${space['page-tablet']})`,
    );
    expect(entries[4]).toBe(`calc(100vw - 2 * ${space.page})`);
  });

  it('sizes the cards of a row by the given width from the tablet breakpoint, not on a phone', () => {
    const entries = splitSizes(getThumbnailSizes(halfOf));

    expect(entries[3]).toBe(
      `(min-width: ${screens.tablet}) ${halfOf(`100vw - 2 * ${space['page-tablet']}`)}`,
    );
    expect(entries[4]).toBe(`calc(100vw - 2 * ${space.page})`);
  });

  it('takes off the left column and its gap from the sections on desktop', () => {
    const [widest] = splitSizes(getThumbnailSizes(wholeOf));

    expect(widest).toBe(
      `(min-width: ${sizes.container}) calc(${sizes.container} - 2 * ${space[120]} - ${sizes.sidebar} - ${space['sidebar-gap']})`,
    );
  });

  it('halves the width of the cards that share their row only', () => {
    expect(getThumbnailSizes(halfOf)).not.toBe(getThumbnailSizes(wholeOf));
    expect(getThumbnailSizes(halfOf)).toContain(`/ 2)`);
    expect(getThumbnailSizes(wholeOf)).not.toContain(`/ 2)`);
  });
});

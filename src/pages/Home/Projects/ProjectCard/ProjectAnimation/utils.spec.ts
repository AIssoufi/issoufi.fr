import { getAnimationSources } from './utils.ts';

describe('getAnimationSources', () => {
  const WIDE = '(min-width: 520px)';
  const FILE = { url: '/fanal-960.avif' };
  const WIDE_FILE = { url: '/fanal-1440.avif', media: WIDE };

  it('gives a single file for every screen to the img, without sources', () => {
    expect(getAnimationSources([FILE])).toEqual({ sources: [], src: '/fanal-960.avif' });
  });

  it('gives a file for some screens a source, before the file for every screen', () => {
    expect(getAnimationSources([WIDE_FILE, FILE])).toEqual({
      sources: [{ url: '/fanal-1440.avif', media: WIDE }],
      src: '/fanal-960.avif',
    });
  });

  it('keeps the sources for different screens in the order of the data', () => {
    const tablet = { url: '/fanal-1200.avif', media: '(min-width: 768px)' };

    expect(getAnimationSources([tablet, WIDE_FILE, FILE])?.sources).toEqual([tablet, WIDE_FILE]);
  });

  it('keeps the first file given twice for the same screens', () => {
    const otherWide = { url: '/other.avif', media: WIDE };

    expect(getAnimationSources([WIDE_FILE, otherWide, FILE])?.sources).toEqual([WIDE_FILE]);
  });

  it('keeps the first file for every screen, and leaves out the files after it', () => {
    const other = { url: '/other.avif' };

    expect(getAnimationSources([FILE, WIDE_FILE, other])).toEqual({
      sources: [],
      src: '/fanal-960.avif',
    });
  });

  it('keeps the URL and the media query of a file alone', () => {
    const wideWithExtras = { ...WIDE_FILE, width: 1440, type: 'image/avif' };

    expect(getAnimationSources([wideWithExtras, FILE])?.sources).toEqual([WIDE_FILE]);
  });

  it.each([
    ['empty', ''],
    ['blank', ' '],
    ['a number', 520],
    ['null', null],
    ['a list', [WIDE]],
  ])('leaves out a file whose media query is %s', (_, media) => {
    expect(getAnimationSources([{ ...WIDE_FILE, media }, FILE])).toEqual({
      sources: [],
      src: '/fanal-960.avif',
    });
  });

  it.each([
    ['without a URL', {}],
    ['with a blank URL', { url: ' ' }],
    ['with white space in its URL', { url: '/fanal 960.avif' }],
    ['with a URL that is no string', { url: 4 }],
    ['that is null', null],
    ['that is a string', '/fanal-960.avif'],
    ['that is a list', [FILE]],
  ])('leaves out a file %s', (_, file) => {
    expect(getAnimationSources([file, FILE])).toEqual({ sources: [], src: '/fanal-960.avif' });
  });

  it('gives nothing without a file for every screen, which the img needs', () => {
    expect(getAnimationSources([WIDE_FILE])).toBeUndefined();
  });

  it.each([
    ['no list', undefined],
    ['null', null],
    ['an object', FILE],
    ['a string', '/fanal-960.avif'],
    ['an empty list', []],
    ['invalid files only', [{ url: '' }, null]],
  ])('gives nothing for %s', (_, files) => {
    expect(getAnimationSources(files)).toBeUndefined();
  });

  it('gives nothing without parameters', () => {
    expect(getAnimationSources()).toBeUndefined();
  });
});

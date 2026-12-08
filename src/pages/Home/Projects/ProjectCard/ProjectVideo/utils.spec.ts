import { getVideoSources } from './utils.ts';

describe('getVideoSources', () => {
  const MP4 = { url: '/fanal.mp4', type: 'video/mp4' };
  const WEBM = { url: '/fanal.webm', type: 'video/webm' };

  it('keeps every file in the order of the data', () => {
    expect(getVideoSources([MP4, WEBM])).toEqual([MP4, WEBM]);
    expect(getVideoSources([WEBM, MP4])).toEqual([WEBM, MP4]);
  });

  it('keeps a video of a single format', () => {
    expect(getVideoSources([WEBM])).toEqual([WEBM]);
  });

  it('keeps the first file of a format given twice', () => {
    expect(getVideoSources([MP4, { url: '/other.mp4', type: 'video/mp4' }, WEBM])).toEqual([
      MP4,
      WEBM,
    ]);
  });

  describe('with media queries', () => {
    const WIDE = '(min-width: 520px)';
    const WIDE_MP4 = { url: '/fanal-1440.mp4', type: 'video/mp4', media: WIDE };
    const WIDE_WEBM = { url: '/fanal-1440.webm', type: 'video/webm', media: WIDE };

    it('keeps a file of each format for the wide screens, then one for every screen', () => {
      const files = [WIDE_MP4, WIDE_WEBM, MP4, WEBM];

      expect(getVideoSources(files)).toEqual(files);
    });

    it('keeps files of the same format for different screens', () => {
      const narrowMp4 = { url: '/fanal-480.mp4', type: 'video/mp4', media: '(max-width: 519px)' };

      expect(getVideoSources([WIDE_MP4, narrowMp4, MP4])).toEqual([WIDE_MP4, narrowMp4, MP4]);
    });

    it('keeps the first file of a format given twice for the same screens', () => {
      const otherWideMp4 = { url: '/other.mp4', type: 'video/mp4', media: WIDE };

      expect(getVideoSources([WIDE_MP4, otherWideMp4, MP4])).toEqual([WIDE_MP4, MP4]);
    });

    it('leaves out a file of a format that an earlier one already gives every screen', () => {
      expect(getVideoSources([MP4, WIDE_MP4, WIDE_WEBM])).toEqual([MP4, WIDE_WEBM]);
    });

    it('keeps a file of another format after one for every screen', () => {
      expect(getVideoSources([MP4, WIDE_WEBM])).toEqual([MP4, WIDE_WEBM]);
    });

    it.each([
      ['empty', ''],
      ['blank', ' '],
      ['a number', 520],
      ['null', null],
      ['a list', [WIDE]],
    ])('leaves out a file whose media query is %s', (_, media) => {
      expect(getVideoSources([{ ...WIDE_MP4, media }, MP4])).toEqual([MP4]);
    });
  });

  it.each([
    ['without a URL', { type: 'video/mp4' }],
    ['with a blank URL', { url: ' ', type: 'video/mp4' }],
    ['with a URL that is no string', { url: 4, type: 'video/mp4' }],
    ['without a format', { url: '/fanal.mp4' }],
    ['of another format', { url: '/fanal.ogv', type: 'video/ogg' }],
    ['of a format in capitals', { url: '/fanal.mp4', type: 'VIDEO/MP4' }],
    ['that is null', null],
    ['that is a string', '/fanal.mp4'],
    ['that is a list', [MP4]],
  ])('leaves out a file %s', (_, file) => {
    expect(getVideoSources([file, WEBM])).toEqual([WEBM]);
  });

  it.each([
    ['no list', undefined],
    ['null', null],
    ['an object', MP4],
    ['a string', '/fanal.mp4'],
    ['an empty list', []],
  ])('gives no file for %s', (_, files) => {
    expect(getVideoSources(files)).toEqual([]);
  });

  it('gives no file without parameters', () => {
    expect(getVideoSources()).toEqual([]);
  });
});

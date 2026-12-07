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

import { getActiveSectionId } from './utils.ts';

const IDS = ['about', 'experiences', 'projects', 'contact'];

describe('getActiveSectionId', () => {
  it('picks the first section of the page in the band, whatever the order of the set', () => {
    expect(getActiveSectionId({ ids: IDS, idsInBand: new Set(['projects', 'experiences']) })).toBe(
      'experiences',
    );
  });

  it('picks the last section once it shows whole', () => {
    expect(
      getActiveSectionId({
        ids: IDS,
        idsInBand: new Set(['projects']),
        isLastSectionVisible: true,
      }),
    ).toBe('contact');
  });

  it('keeps the previous section while none is in the band', () => {
    expect(getActiveSectionId({ ids: IDS, idsInBand: new Set(), previousId: 'about' })).toBe(
      'about',
    );
    expect(getActiveSectionId({ ids: IDS, previousId: 'projects' })).toBe('projects');
  });

  it('picks none without a section in the band nor a previous one', () => {
    expect(getActiveSectionId({ ids: IDS, idsInBand: new Set() })).toBeUndefined();
  });

  it('ignores an id of the band that names no section', () => {
    expect(
      getActiveSectionId({ ids: IDS, idsInBand: new Set(['menu']), previousId: 'about' }),
    ).toBe('about');
  });

  it('picks none without sections, even when the last one shows', () => {
    expect(getActiveSectionId({ ids: [], isLastSectionVisible: true })).toBeUndefined();
  });
});

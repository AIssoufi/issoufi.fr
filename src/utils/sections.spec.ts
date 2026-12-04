import { HOME_SECTION_IDS } from '../constants/sections.ts';
import { formatSectionNumber, isHomeSectionId } from './sections.ts';

describe('formatSectionNumber', () => {
  it('numbers the sections from 01, in the order of the page', () => {
    expect(HOME_SECTION_IDS.map(id => formatSectionNumber(id))).toEqual(['01', '02', '03', '04']);
  });

  it.each([
    ['an unknown id', 'skills'],
    ['an id of another case', 'About'],
    ['an empty string', ''],
    ['a number', 1],
    ['nothing', undefined],
    ['null', null],
  ])('returns an empty string for %s', (_, id) => {
    expect(formatSectionNumber(id)).toBe('');
  });
});

describe('isHomeSectionId', () => {
  it.each(HOME_SECTION_IDS)('accepts the id %s', id => {
    expect(isHomeSectionId(id)).toBe(true);
  });

  it.each([
    ['an unknown id', 'skills'],
    ['an id of another case', 'Projects'],
    ['an id with its hash', '#projects'],
    ['an empty string', ''],
    ['an object', {}],
    ['nothing', undefined],
  ])('refuses %s', (_, value) => {
    expect(isHomeSectionId(value)).toBe(false);
  });
});

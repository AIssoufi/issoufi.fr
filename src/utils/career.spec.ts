import { CAREER_START_YEAR, getYearsOfExperience, getYearsSince } from './career.ts';

describe('getYearsSince', () => {
  const startYear = 2017;

  afterEach(() => {
    vi.useRealTimers();
  });

  it('counts the difference of the calendar years', () => {
    expect(getYearsSince({ startYear, now: new Date(2026, 11, 4) })).toBe(9);
  });

  it('goes up on 1 January, at midnight', () => {
    expect(getYearsSince({ startYear, now: new Date(2026, 11, 31, 23, 59, 59) })).toBe(9);
    expect(getYearsSince({ startYear, now: new Date(2027, 0, 1, 0, 0, 0) })).toBe(10);
  });

  it('counts the same number all year long', () => {
    expect(getYearsSince({ startYear, now: new Date(2026, 0, 1) })).toBe(9);
    expect(getYearsSince({ startYear, now: new Date(2026, 5, 15) })).toBe(9);
  });

  it('returns 0 in the start year', () => {
    expect(getYearsSince({ startYear, now: new Date(2017, 0, 1) })).toBe(0);
    expect(getYearsSince({ startYear, now: new Date(2017, 11, 31) })).toBe(0);
  });

  it('returns 0 before the start year', () => {
    expect(getYearsSince({ startYear, now: new Date(2016, 11, 31) })).toBe(0);
  });

  it('counts across centuries', () => {
    expect(getYearsSince({ startYear: 1999, now: new Date(2100, 0, 1) })).toBe(101);
  });

  describe('edge cases', () => {
    const now = new Date(2026, 0, 1);

    it.each([
      ['an invalid date', { startYear, now: new Date('not a date') }],
      ['a date that is not a Date', { startYear, now: '2026-01-01' }],
      ['a decimal start year', { startYear: 2017.5, now }],
      ['a start year of NaN', { startYear: Number.NaN, now }],
      ['an infinite start year', { startYear: Number.POSITIVE_INFINITY, now }],
      ['a start year that is a string', { startYear: '2017', now }],
      ['a missing start year', { now }],
    ])('returns 0 for %s instead of NaN', (_, params) => {
      expect(getYearsSince(params as Parameters<typeof getYearsSince>[0])).toBe(0);
    });

    it('defaults to the current date', () => {
      vi.useFakeTimers();
      vi.setSystemTime(new Date(2030, 6, 1));

      expect(getYearsSince({ startYear })).toBe(13);
    });
  });
});

describe('getYearsOfExperience', () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it('counts from 2017, when the owner discovered Node.js and React', () => {
    expect(CAREER_START_YEAR).toBe(2017);
  });

  it('counts the calendar years since the start year', () => {
    expect(getYearsOfExperience(new Date(2026, 11, 4))).toBe(9);
    expect(getYearsOfExperience(new Date(2027, 0, 1))).toBe(10);
  });

  it('defaults to the current date', () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date(2030, 0, 1));

    expect(getYearsOfExperience()).toBe(13);
  });

  it('returns 0 for an invalid date', () => {
    expect(getYearsOfExperience(new Date('not a date'))).toBe(0);
  });
});

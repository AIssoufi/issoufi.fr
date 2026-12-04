/**
 * Year in which the owner discovered Node.js and React, in his internship at Beepeers, from which
 * he counts his years of experience: the single source of every years-of-experience figure of the
 * site and the CV.
 */
export const CAREER_START_YEAR = 2017;

/** Parameters of {@link getYearsSince}. */
interface GetYearsSinceParams {
  /** Year of the start, e.g. `2017`. */
  startYear: number;
  /** Date to count up to. Defaults to the current date. */
  now?: Date;
}

/**
 * Counts the calendar years from a year to a date: the difference of their years, so that the
 * count goes up every 1 January, whatever the day of the start in its year.
 *
 * @returns Number of years, never negative. `0` when the start year is not a whole number or the
 * date is invalid, so a bad value never shows up as `NaN`.
 *
 * @example
 * getYearsSince({ startYear: 2017, now: new Date(2026, 11, 31) }); // 9
 * getYearsSince({ startYear: 2017, now: new Date(2027, 0, 1) }); // 10
 */
export function getYearsSince({ startYear, now = new Date() }: GetYearsSinceParams): number {
  const isValidDate = now instanceof Date && !Number.isNaN(now.getTime());
  if (!Number.isInteger(startYear) || !isValidDate) return 0;

  return Math.max(0, now.getFullYear() - startYear);
}

/**
 * Counts the years of experience of the owner since {@link CAREER_START_YEAR}, those of the about
 * section, of the descriptions of the pages and of the profile of the CV.
 *
 * @param now - Date to count up to. Defaults to the current date.
 * @returns Number of years of experience.
 *
 * @example
 * getYearsOfExperience(new Date(2026, 11, 4)); // 9
 */
export function getYearsOfExperience(now: Date = new Date()): number {
  return getYearsSince({ startYear: CAREER_START_YEAR, now });
}

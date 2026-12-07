import type { TFunction } from 'i18next';

import { VISIBLE_JOB_COUNT } from './constants.ts';

/**
 * Tells whether a value is a whole number above zero, such as a year of the data or a number of
 * jobs.
 *
 * @param value - Value to check, read from the data or a prop.
 * @returns Whether the value is an integer greater than 0.
 *
 * @example
 * isPositiveInteger(3); // true
 * isPositiveInteger(0); // false
 * isPositiveInteger('3'); // false
 */
export const isPositiveInteger = (value: unknown): value is number =>
  typeof value === 'number' && Number.isInteger(value) && value > 0;

/** Whether a value is a year that the data may give: a whole number above zero. */
const isYear = isPositiveInteger;

/** Whether the data leaves out the end of a job, as it does for the current one. */
const isMissing = (value: unknown): value is undefined | null =>
  value === undefined || value === null;

/** Years of a job, as the `summary` of its company in `.data/experiences.json` gives them. */
interface JobYears {
  /** Year the job started. */
  startYear?: unknown;
  /** Year the job ended, missing for the current job. */
  endYear?: unknown;
}

/**
 * Tells whether a job is the current one: a valid start and no end.
 *
 * @param years - Years of the job, which may come from JSON with missing or wrong fields.
 * @returns `false` without a valid start year, so that a mistake of the data never marks a job
 * current.
 *
 * @example
 * isCurrentJob({ startYear: 2021 }); // true
 * isCurrentJob({ startYear: 2019, endYear: 2021 }); // false
 */
export function isCurrentJob({ startYear, endYear }: JobYears = {}): boolean {
  return isYear(startYear) && isMissing(endYear);
}

/** Parameters of {@link formatJobPeriod}. */
interface FormatJobPeriodParams extends JobYears {
  /** Translation function of the language to write the period in. */
  t: TFunction;
}

/**
 * Writes the years of a job, as its card shows them: "2019 à 2021", "2021 à aujourd'hui" for the
 * current job, or the year alone for a job of a single year.
 *
 * @returns An empty string without a valid start year, or with an end year that is not a year or
 * comes before the start, so that a mistake of the data shows no wrong period.
 *
 * @example
 * formatJobPeriod({ startYear: 2019, endYear: 2021, t }); // '2019 à 2021'
 * formatJobPeriod({ startYear: 2021, t }); // '2021 à aujourd’hui'
 * formatJobPeriod({ startYear: 2018, endYear: 2018, t }); // '2018'
 */
export function formatJobPeriod({ startYear, endYear, t }: FormatJobPeriodParams): string {
  if (!isYear(startYear)) return '';
  if (isMissing(endYear)) return t('experiences.periodToNow', { start: startYear });

  const isValidEnd = isYear(endYear) && endYear >= startYear;
  if (!isValidEnd) return '';
  if (endYear === startYear) return String(startYear);

  return t('experiences.period', { start: startYear, end: endYear });
}

/** Parameters of {@link countEarlierJobs}. */
interface CountEarlierJobsParams {
  /** Number of jobs of the data. */
  jobCount?: unknown;
}

/**
 * Counts the earlier jobs that the experiences section folds under its toggle: the jobs after the
 * `VISIBLE_JOB_COUNT` latest ones, which the toggle names ("Voir les 3 expériences précédentes").
 *
 * @returns 0 when every job is visible, and for a count that is not a whole number above 0, so
 * that a mistake shows every job without a toggle rather than hide one.
 *
 * @example
 * countEarlierJobs({ jobCount: 6 }); // 3
 * countEarlierJobs({ jobCount: 2 }); // 0
 */
export function countEarlierJobs({ jobCount }: CountEarlierJobsParams = {}): number {
  if (!isPositiveInteger(jobCount)) return 0;
  return Math.max(0, jobCount - VISIBLE_JOB_COUNT);
}

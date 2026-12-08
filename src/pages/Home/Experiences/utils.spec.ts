import i18n from '../../../i18n/index.ts';
import { VISIBLE_JOB_COUNT } from './constants.ts';
import { countEarlierJobs, formatJobPeriod, isCurrentJob, isPositiveInteger } from './utils.ts';

const fr = i18n.getFixedT('fr');
const en = i18n.getFixedT('en');

describe('isCurrentJob', () => {
  it('marks a job with a start and no end as current', () => {
    expect(isCurrentJob({ startYear: 2021 })).toBe(true);
    expect(isCurrentJob({ startYear: 2021, endYear: null })).toBe(true);
  });

  it.each([
    ['a job with an end', { startYear: 2019, endYear: 2021 }],
    ['a job of a single year', { startYear: 2018, endYear: 2018 }],
    ['a job without a start', {}],
    ['a job with a start of text', { startYear: '2021' }],
    ['a job with a start of no whole year', { startYear: 2021.5 }],
    ['a job with a start of zero', { startYear: 0 }],
  ])('does not mark %s as current', (_, years) => {
    expect(isCurrentJob(years)).toBe(false);
  });

  it('does not mark a job as current without its years', () => {
    expect(isCurrentJob()).toBe(false);
  });
});

describe('formatJobPeriod', () => {
  it.each([
    ['fr', fr, '2019 à 2021'],
    ['en', en, '2019 to 2021'],
  ])('writes the years of a job in %s', (_, t, expected) => {
    expect(formatJobPeriod({ startYear: 2019, endYear: 2021, t })).toBe(expected);
  });

  it.each([
    ['fr', fr, '2021 à aujourd’hui'],
    ['en', en, '2021 to present'],
  ])('writes the current job up to today in %s', (_, t, expected) => {
    expect(formatJobPeriod({ startYear: 2021, t })).toBe(expected);
    expect(formatJobPeriod({ startYear: 2021, endYear: null, t })).toBe(expected);
  });

  it('writes the year alone for a job of a single year', () => {
    expect(formatJobPeriod({ startYear: 2018, endYear: 2018, t: fr })).toBe('2018');
  });

  it.each([
    ['no start', { endYear: 2021 }],
    ['a start of text', { startYear: '2019', endYear: 2021 }],
    ['a negative start', { startYear: -2019, endYear: 2021 }],
    ['an end before the start', { startYear: 2021, endYear: 2019 }],
    ['an end of text', { startYear: 2019, endYear: '2021' }],
    ['an end of no whole year', { startYear: 2019, endYear: 2020.5 }],
  ])('writes nothing for %s', (_, years) => {
    expect(formatJobPeriod({ ...years, t: fr })).toBe('');
  });
});

describe('isPositiveInteger', () => {
  it.each([1, 3, 2021])('accepts %s', value => {
    expect(isPositiveInteger(value)).toBe(true);
  });

  it.each([
    ['zero', 0],
    ['a negative number', -1],
    ['a fraction', 1.5],
    ['NaN', Number.NaN],
    ['Infinity', Number.POSITIVE_INFINITY],
    ['a string', '3'],
    ['null', null],
    ['undefined', undefined],
  ])('refuses %s', (_, value) => {
    expect(isPositiveInteger(value)).toBe(false);
  });
});

describe('countEarlierJobs', () => {
  it(`counts the jobs after the ${VISIBLE_JOB_COUNT} visible ones`, () => {
    expect(countEarlierJobs({ jobCount: 6 })).toBe(6 - VISIBLE_JOB_COUNT);
    expect(countEarlierJobs({ jobCount: VISIBLE_JOB_COUNT + 1 })).toBe(1);
  });

  it.each([0, 1, VISIBLE_JOB_COUNT])('counts none when %s jobs are all visible', jobCount => {
    expect(countEarlierJobs({ jobCount })).toBe(0);
  });

  it.each([
    ['a negative number', -1],
    ['a fraction', 4.5],
    ['NaN', Number.NaN],
    ['Infinity', Number.POSITIVE_INFINITY],
    ['a string', '6'],
    ['null', null],
    ['undefined', undefined],
  ])('counts none for %s, so that every job shows', (_, jobCount) => {
    expect(countEarlierJobs({ jobCount })).toBe(0);
  });

  it('counts none without parameters', () => {
    expect(countEarlierJobs()).toBe(0);
  });
});

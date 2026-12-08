// @ts-check
import {
  DEPLOY_TIME_ZONE,
  ISO_DATE_LENGTH,
  MINUTES_PER_DAY,
  MINUTES_PER_HOUR,
  MS_PER_MINUTE,
  UTC_OFFSET_NAME_PATTERN,
} from '../constants/schedule.mjs';

/**
 * Parameters of {@link getUtcOffsetMinutes}.
 * @typedef {object} GetUtcOffsetMinutesParams
 * @property {Date} [date] - Moment to read the offset at. Defaults to now.
 * @property {string} [timeZone] - IANA time zone, e.g. `Europe/Paris`. Defaults to
 * {@link DEPLOY_TIME_ZONE}.
 */

/**
 * Reads the offset of a time zone from UTC at a given moment, daylight saving time included.
 * @param {GetUtcOffsetMinutesParams} [params]
 * @returns {number | undefined} The offset in minutes, e.g. `120` for UTC+02:00 and `-210` for
 * UTC-03:30, or `undefined` when the date is invalid, the time zone unknown, or the offset not a
 * whole number of minutes (see {@link UTC_OFFSET_NAME_PATTERN}).
 * @example
 * getUtcOffsetMinutes({ date: new Date('2026-07-01T04:00:00Z') }); // 120
 * getUtcOffsetMinutes({ date: new Date('2026-12-01T05:00:00Z') }); // 60
 */
export const getUtcOffsetMinutes = ({ date = new Date(), timeZone = DEPLOY_TIME_ZONE } = {}) => {
  const isValidDate = date instanceof Date && !Number.isNaN(date.getTime());
  if (!isValidDate) return undefined;

  let offsetName;
  try {
    offsetName = new Intl.DateTimeFormat('en-US', { timeZone, timeZoneName: 'longOffset' })
      .formatToParts(date)
      .find(part => part.type === 'timeZoneName')?.value;
  } catch {
    // An unknown time zone throws a RangeError
    return undefined;
  }

  const match = UTC_OFFSET_NAME_PATTERN.exec(offsetName ?? '');
  if (!match) return undefined;

  const [, sign, hours, minutes] = match;
  // `GMT` alone, without a sign, is UTC itself
  if (!sign) return 0;

  const offset = Number(hours) * MINUTES_PER_HOUR + Number(minutes);
  return sign === '-' ? -offset : offset;
};

/**
 * Local date and time of a moment in a time zone, from {@link getLocalTime}.
 * @typedef {object} LocalTime
 * @property {string} day - Local date, `YYYY-MM-DD`.
 * @property {number} minutes - Local time, in minutes after midnight, from 0 to 1439.
 */

/**
 * Parameters of {@link getLocalTime}.
 * @typedef {object} GetLocalTimeParams
 * @property {Date} date - Moment to read.
 * @property {string} [timeZone] - IANA time zone, e.g. `Europe/Paris`. Defaults to
 * {@link DEPLOY_TIME_ZONE}.
 */

/**
 * Reads the local date and time of a moment in a time zone, daylight saving time included.
 * @param {GetLocalTimeParams} params
 * @returns {LocalTime | undefined} The local date and time, or `undefined` when
 * {@link getUtcOffsetMinutes} cannot read the offset at that moment.
 * @example
 * getLocalTime({ date: new Date('2026-07-01T04:07:00Z') }); // { day: '2026-07-01', minutes: 367 }
 */
export const getLocalTime = ({ date, timeZone = DEPLOY_TIME_ZONE }) => {
  const offsetMinutes = getUtcOffsetMinutes({ date, timeZone });
  if (offsetMinutes === undefined) return undefined;

  // A UTC date shifted by the offset reads, in UTC, as the local date and time
  const local = new Date(date.getTime() + offsetMinutes * MS_PER_MINUTE);
  return {
    day: local.toISOString().slice(0, ISO_DATE_LENGTH),
    minutes: local.getUTCHours() * MINUTES_PER_HOUR + local.getUTCMinutes(),
  };
};

/**
 * Writes a local time the way people read it.
 * @param {number} minutes - Minutes after midnight, from 0 to 1439.
 * @returns {string} The time on 24 hours, e.g. `06:07`, or an empty string for a value that is
 * not a whole number of minutes within a day.
 * @example
 * formatLocalTime(367); // '06:07'
 */
export const formatLocalTime = minutes => {
  const isTimeOfDay = Number.isInteger(minutes) && minutes >= 0 && minutes < MINUTES_PER_DAY;
  if (!isTimeOfDay) return '';

  const hours = String(Math.floor(minutes / MINUTES_PER_HOUR)).padStart(2, '0');
  return `${hours}:${String(minutes % MINUTES_PER_HOUR).padStart(2, '0')}`;
};

import { MINUTES_PER_DAY } from '../constants/schedule.mjs';
import { formatLocalTime, getLocalTime, getUtcOffsetMinutes } from './local-time.mjs';

describe('getUtcOffsetMinutes', () => {
  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it.each([
    ['2026-07-01T04:00:00Z', 120],
    ['2026-12-01T05:00:00Z', 60],
    // Summer time ends at 1:00 UTC on the last Sunday of October, and starts at 1:00 UTC on the
    // last Sunday of March
    ['2026-10-25T00:59:59Z', 120],
    ['2026-10-25T01:00:00Z', 60],
    ['2027-03-28T00:59:59Z', 60],
    ['2027-03-28T01:00:00Z', 120],
  ])('reads the offset of Europe/Paris at %s', (date, offset) => {
    expect(getUtcOffsetMinutes({ date: new Date(date) })).toBe(offset);
  });

  it.each([
    ['UTC', 0],
    ['Asia/Kolkata', 330],
    ['America/St_Johns', -150],
    ['America/Sao_Paulo', -180],
  ])('reads the offset of %s', (timeZone, offset) => {
    expect(getUtcOffsetMinutes({ date: new Date('2026-07-01T04:00:00Z'), timeZone })).toBe(offset);
  });

  it('defaults to the current date', () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-12-01T05:00:00Z'));
    expect(getUtcOffsetMinutes()).toBe(60);
  });

  it.each([new Date('not a date'), new Date(NaN), '2026-07-01T04:00:00Z', 0, null])(
    'returns undefined for the date %o',
    date => {
      expect(getUtcOffsetMinutes({ date })).toBeUndefined();
    },
  );

  it.each(['Nowhere/Unknown', '', null, 42])('returns undefined for the time zone %o', timeZone => {
    expect(getUtcOffsetMinutes({ date: new Date(), timeZone })).toBeUndefined();
  });

  it('returns undefined for an offset with seconds, such as the local mean time of Paris', () => {
    expect(getUtcOffsetMinutes({ date: new Date('1900-01-01T05:00:00Z') })).toBeUndefined();
  });

  it('reads GMT alone as UTC, as older versions of ICU name it', () => {
    vi.spyOn(Intl.DateTimeFormat.prototype, 'formatToParts').mockReturnValue([
      { type: 'timeZoneName', value: 'GMT' },
    ]);
    expect(getUtcOffsetMinutes({ date: new Date(), timeZone: 'UTC' })).toBe(0);
  });

  it('returns undefined when the date has no time zone name', () => {
    vi.spyOn(Intl.DateTimeFormat.prototype, 'formatToParts').mockReturnValue([]);
    expect(getUtcOffsetMinutes({ date: new Date() })).toBeUndefined();
  });
});

describe('getLocalTime', () => {
  it.each([
    ['2026-07-01T04:07:00Z', { day: '2026-07-01', minutes: 367 }],
    ['2026-12-01T04:07:00Z', { day: '2026-12-01', minutes: 307 }],
    // Midnight in Paris is still the day before in UTC
    ['2026-07-01T22:30:00Z', { day: '2026-07-02', minutes: 30 }],
    ['2026-12-31T23:00:00Z', { day: '2027-01-01', minutes: 0 }],
    ['2026-12-31T22:59:00Z', { day: '2026-12-31', minutes: 1439 }],
  ])('reads %s in Europe/Paris', (date, localTime) => {
    expect(getLocalTime({ date: new Date(date) })).toEqual(localTime);
  });

  it('reads another time zone', () => {
    expect(
      getLocalTime({ date: new Date('2026-07-01T04:07:00Z'), timeZone: 'America/St_Johns' }),
    ).toEqual({ day: '2026-07-01', minutes: 97 });
  });

  it.each([
    [new Date('not a date'), 'Europe/Paris'],
    [new Date('2026-07-01T04:07:00Z'), 'Nowhere/Unknown'],
  ])('returns undefined for %o in %s', (date, timeZone) => {
    expect(getLocalTime({ date, timeZone })).toBeUndefined();
  });
});

describe('formatLocalTime', () => {
  it.each([
    [367, '06:07'],
    [0, '00:00'],
    [59, '00:59'],
    [60, '01:00'],
    [MINUTES_PER_DAY - 1, '23:59'],
  ])('writes %i minutes after midnight as %s', (minutes, time) => {
    expect(formatLocalTime(minutes)).toBe(time);
  });

  it.each([MINUTES_PER_DAY, -1, 6.5, Number.NaN, Infinity, '367', null, undefined])(
    'writes nothing for %o',
    minutes => {
      expect(formatLocalTime(minutes)).toBe('');
    },
  );
});

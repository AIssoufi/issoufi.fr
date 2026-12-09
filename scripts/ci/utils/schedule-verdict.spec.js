import { getScheduleVerdict } from './schedule-verdict.mjs';
import { RUNS_URL, scheduledRun, triggerRun } from './testUtils.js';

describe('getScheduleVerdict', () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  // 6:07 in Paris
  const summerRun = scheduledRun({ id: 10, createdAt: '2026-07-01T04:07:00Z' });
  const winterRun = scheduledRun({ id: 10, createdAt: '2026-12-01T05:07:00Z' });

  /** The verdict of the scheduled run `id` 10, created at `createdAt`, among `others`. */
  const verdictAt = ({ createdAt, others = [] }) =>
    getScheduleVerdict({
      eventName: 'schedule',
      runId: 10,
      runs: [
        scheduledRun({ id: 10, createdAt, status: 'in_progress', conclusion: null }),
        ...others,
      ],
    });

  it('lets a run started by hand go on, whatever the date and the other runs', () => {
    expect(
      getScheduleVerdict({
        eventName: 'workflow_dispatch',
        runs: [summerRun],
        date: new Date('not a date'),
      }),
    ).toEqual({ isDue: true, message: 'Started by hand: no schedule to check.' });
  });

  it.each([false, undefined, 'true', 1])(
    'lets a run started by hand with the scheduled input %o go on as one started by hand',
    hasScheduledInput => {
      const verdict = getScheduleVerdict({
        eventName: 'workflow_dispatch',
        hasScheduledInput,
        runs: [summerRun],
        date: new Date('2026-07-01T03:07:00Z'),
      });
      expect(verdict).toEqual({ isDue: true, message: 'Started by hand: no schedule to check.' });
    },
  );

  describe('for a run of the Cloudflare trigger, started by hand with the scheduled input', () => {
    /** The verdict of the run `id` 10 of the trigger, created at `createdAt`, among `others`. */
    const triggerVerdictAt = ({ createdAt, others = [] }) =>
      getScheduleVerdict({
        eventName: 'workflow_dispatch',
        hasScheduledInput: true,
        runId: 10,
        runs: [
          triggerRun({ id: 10, createdAt, status: 'in_progress', conclusion: null }),
          ...others,
        ],
      });

    it('lets the first scheduled run of the day go on from 6:00', () => {
      expect(triggerVerdictAt({ createdAt: '2026-07-01T04:05:00Z' })).toEqual({
        isDue: true,
        message: 'It is 06:05 in Europe/Paris: the first scheduled run of the day deploys.',
      });
    });

    it('stops it before 6:00 in Paris', () => {
      expect(triggerVerdictAt({ createdAt: '2026-12-01T04:05:00Z' })).toEqual({
        isDue: false,
        message: 'Skipped: it is 05:05 in Europe/Paris, before the deploy of 06:00.',
      });
    });

    it('stops it once a run of the crons passed today', () => {
      const cronRun = scheduledRun({ id: 9, createdAt: '2026-07-01T04:07:00Z' });
      expect(triggerVerdictAt({ createdAt: '2026-07-01T04:35:00Z', others: [cronRun] })).toEqual({
        isDue: false,
        message: `Skipped: the scheduled run of 06:07 already went through today: ${RUNS_URL}/9`,
      });
    });

    it('lets it try again after a run of the trigger that failed', () => {
      const failedRun = triggerRun({
        id: 9,
        createdAt: '2026-07-01T04:05:00Z',
        conclusion: 'failure',
      });
      expect(
        triggerVerdictAt({ createdAt: '2026-07-01T04:35:00Z', others: [failedRun] }).message,
      ).toBe(
        `It is 06:35 in Europe/Paris, and the scheduled run of 06:05 did not pass (failure): this one tries again. ${RUNS_URL}/9`,
      );
    });
  });

  it('stops a run of the crons once a run of the trigger passed today', () => {
    const passedRun = triggerRun({ id: 9, createdAt: '2026-07-01T04:05:00Z' });
    expect(verdictAt({ createdAt: '2026-07-01T04:07:00Z', others: [passedRun] })).toEqual({
      isDue: false,
      message: `Skipped: the scheduled run of 06:05 already went through today: ${RUNS_URL}/9`,
    });
  });

  it('reads a run of the crons as scheduled, whatever its scheduled input', () => {
    const verdict = getScheduleVerdict({
      eventName: 'schedule',
      hasScheduledInput: false,
      runId: 10,
      runs: [summerRun],
    });
    expect(verdict.isDue).toBe(true);
  });

  it('stops a run started by another event, even with the scheduled input', () => {
    expect(
      getScheduleVerdict({ eventName: 'push', hasScheduledInput: true, runs: [summerRun] }),
    ).toEqual({ isDue: false, message: 'Skipped: a run started by push does not deploy.' });
  });

  it.each([
    ['summer', summerRun],
    ['winter', winterRun],
  ])('lets the first scheduled run of the day from 6:00 go on in %s', (_, run) => {
    expect(getScheduleVerdict({ eventName: 'schedule', runId: 10, runs: [run] })).toEqual({
      isDue: true,
      message: 'It is 06:07 in Europe/Paris: the first scheduled run of the day deploys.',
    });
  });

  it('stops a run before 6:00 in Paris', () => {
    expect(verdictAt({ createdAt: '2026-12-01T04:37:00Z' })).toEqual({
      isDue: false,
      message: 'Skipped: it is 05:37 in Europe/Paris, before the deploy of 06:00.',
    });
  });

  it.each([
    ['2026-12-01T04:59:59Z', false],
    ['2026-12-01T05:00:00Z', true],
    ['2026-07-01T03:59:00Z', false],
    ['2026-07-01T04:00:00Z', true],
  ])('goes on from 6:00 in Paris exactly (%s)', (createdAt, isDue) => {
    expect(verdictAt({ createdAt }).isDue).toBe(isDue);
  });

  it.each([
    // The day summer time ends: 4:07 UTC is already 5:07 in Paris, 5:07 UTC is 6:07
    ['2026-10-25T04:07:00Z', false],
    ['2026-10-25T05:07:00Z', true],
    // The day summer time starts: 4:07 UTC is already 6:07 in Paris
    ['2027-03-28T04:07:00Z', true],
  ])('starts at 6:00 in Paris on a day of time change (%s)', (createdAt, isDue) => {
    expect(verdictAt({ createdAt }).isDue).toBe(isDue);
  });

  it('stops once a scheduled run of the day passed', () => {
    const passedRun = scheduledRun({ id: 9, createdAt: '2026-07-01T04:07:00Z' });
    expect(verdictAt({ createdAt: '2026-07-01T04:37:00Z', others: [passedRun] })).toEqual({
      isDue: false,
      message: `Skipped: the scheduled run of 06:07 already went through today: ${RUNS_URL}/9`,
    });
  });

  it('finds the run that passed among failed ones', () => {
    const others = [
      scheduledRun({ id: 9, createdAt: '2026-07-01T05:07:00Z', conclusion: 'failure' }),
      scheduledRun({ id: 8, createdAt: '2026-07-01T04:37:00Z' }),
      scheduledRun({ id: 7, createdAt: '2026-07-01T04:07:00Z', conclusion: 'failure' }),
    ];
    expect(verdictAt({ createdAt: '2026-07-01T05:37:00Z', others }).message).toBe(
      `Skipped: the scheduled run of 06:37 already went through today: ${RUNS_URL}/8`,
    );
  });

  it('tries again after a scheduled run of the day that failed', () => {
    const failedRun = scheduledRun({
      id: 9,
      createdAt: '2026-07-01T04:07:00Z',
      conclusion: 'failure',
    });
    expect(verdictAt({ createdAt: '2026-07-01T04:37:00Z', others: [failedRun] })).toEqual({
      isDue: true,
      message: `It is 06:37 in Europe/Paris, and the scheduled run of 06:07 did not pass (failure): this one tries again. ${RUNS_URL}/9`,
    });
  });

  it('names the status of an earlier run without a conclusion', () => {
    const others = [
      scheduledRun({
        id: 9,
        createdAt: '2026-07-01T04:07:00Z',
        status: 'queued',
        conclusion: null,
      }),
    ];
    expect(verdictAt({ createdAt: '2026-07-01T04:37:00Z', others }).message).toContain(
      'did not pass (queued)',
    );
  });

  it.each([
    ['a run before 6:00', scheduledRun({ id: 9, createdAt: '2026-12-01T04:37:00Z' })],
    ['a run of the day before', scheduledRun({ id: 9, createdAt: '2026-11-30T05:07:00Z' })],
    ['a run created after this one', scheduledRun({ id: 11, createdAt: '2026-12-01T05:37:00Z' })],
    ['this run itself', scheduledRun({ id: 10, createdAt: '2026-12-01T04:37:00Z' })],
  ])('does not count %s that passed', (_, run) => {
    const verdict = getScheduleVerdict({
      eventName: 'schedule',
      runId: 10,
      runs: [run],
      date: new Date('2026-12-01T05:07:00Z'),
    });
    expect(verdict).toEqual({
      isDue: true,
      message: 'It is 06:07 in Europe/Paris: the first scheduled run of the day deploys.',
    });
  });

  it('reads the moment of the run from its creation, whatever the delay of its first job', () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-12-01T05:30:00Z'));
    expect(verdictAt({ createdAt: '2026-12-01T04:37:00Z' }).isDue).toBe(false);
  });

  it('defaults to now when the run is not in the list', () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-12-01T05:07:00Z'));
    expect(getScheduleVerdict({ eventName: 'schedule', runId: 10 }).isDue).toBe(true);
    expect(getScheduleVerdict({ eventName: 'schedule', runId: 10, runs: undefined }).isDue).toBe(
      true,
    );
  });

  it.each([
    ['push', 'Skipped: a run started by push does not deploy.'],
    [undefined, 'Skipped: a run started by an unknown event does not deploy.'],
    ['', 'Skipped: a run started by an unknown event does not deploy.'],
  ])('stops a run started by %o', (eventName, message) => {
    expect(getScheduleVerdict({ eventName, runId: 10, runs: [summerRun] })).toEqual({
      isDue: false,
      message,
    });
  });

  it('stops without any parameter', () => {
    expect(getScheduleVerdict().isDue).toBe(false);
  });

  it.each([new Date('not a date'), new Date('1900-01-01T05:07:00Z')])(
    'stops a scheduled run when the offset of Paris is unknown at %o',
    date => {
      expect(getScheduleVerdict({ eventName: 'schedule', runs: [], date })).toEqual({
        isDue: false,
        message: 'Skipped: the offset of Europe/Paris from UTC is unknown at this date.',
      });
    },
  );
});

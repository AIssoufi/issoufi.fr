import { getScheduleGapWarning, getTriggerGapWarning } from './schedule-gap-warnings.mjs';
import { mergeScheduledRuns } from './scheduled-runs.mjs';
import { RUNS_URL, scheduledRun, triggerRun } from './testUtils.js';

describe('getScheduleGapWarning', () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  const thisRun = scheduledRun({
    id: 10,
    createdAt: '2026-10-19T04:07:00Z',
    status: 'in_progress',
    conclusion: null,
  });

  /** The warning of the scheduled run `id` 10 when the run before it was created at `createdAt`. */
  const warningAfter = createdAt =>
    getScheduleGapWarning({
      eventName: 'schedule',
      runId: 10,
      runs: [thisRun, scheduledRun({ id: 9, createdAt })],
    });

  it('stays quiet when the run before is from the same morning', () => {
    expect(warningAfter('2026-10-19T03:37:00Z')).toBeUndefined();
  });

  it.each(['2026-10-18T04:07:00Z', '2026-10-17T16:07:00Z'])(
    'stays quiet up to a gap of 36 hours, delays of GitHub included (%s)',
    createdAt => {
      expect(warningAfter(createdAt)).toBeUndefined();
    },
  );

  it('warns from a gap of more than 36 hours', () => {
    expect(warningAfter('2026-10-17T16:06:59Z')).toContain(
      'for 36 hours, since 2026-10-17T16:06:59.000Z',
    );
  });

  it('names the gap and the last scheduled run after a day without any', () => {
    expect(warningAfter('2026-10-17T06:37:00Z')).toBe(
      `No scheduled run of deploy-production.yml for 45 hours, since 2026-10-17T06:37:00.000Z: neither the Cloudflare trigger nor the crons of GitHub started a run on at least one day, so nothing was deployed then. Check the trigger and its token (docs/deployment.md) and that the workflow is enabled in the Actions tab, and start it by hand if a deploy is missing. ${RUNS_URL}/9`,
    );
  });

  it('stays quiet for the first scheduled run', () => {
    expect(
      getScheduleGapWarning({ eventName: 'schedule', runId: 10, runs: [thisRun] }),
    ).toBeUndefined();
  });

  it('stays quiet for the first run of the trigger, started by hand with the scheduled input', () => {
    const ownRun = triggerRun({ id: 10, createdAt: '2026-10-19T04:05:00Z' });
    const params = { eventName: 'workflow_dispatch', runId: 10, runs: [ownRun] };
    expect(getScheduleGapWarning({ ...params, hasScheduledInput: true })).toBeUndefined();
    expect(getScheduleGapWarning(params)).toMatch(/^No scheduled run .* has ever started/);
  });

  it('counts a run of the trigger as the last scheduled run', () => {
    const runs = [thisRun, triggerRun({ id: 9, createdAt: '2026-10-18T04:05:00Z' })];
    expect(getScheduleGapWarning({ eventName: 'schedule', runId: 10, runs })).toBeUndefined();
  });

  it.each([[[]], [undefined]])(
    'warns a run started by hand when no scheduled run ever started (%o)',
    runs => {
      expect(getScheduleGapWarning({ eventName: 'workflow_dispatch', runId: 20, runs })).toBe(
        'No scheduled run of deploy-production.yml has ever started: check that the Cloudflare trigger is deployed with its token (docs/deployment.md), that the workflow is enabled in the Actions tab, and that its crons are on the default branch.',
      );
    },
  );

  it('measures the gap of a run started by hand from now', () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-10-20T17:00:00Z'));
    const runs = [thisRun];
    expect(getScheduleGapWarning({ eventName: 'workflow_dispatch', runId: 20, runs })).toMatch(
      /^No scheduled run of deploy-production\.yml for 36 hours, since 2026-10-19T04:07:00\.000Z/,
    );
    vi.setSystemTime(new Date('2026-10-20T06:00:00Z'));
    expect(
      getScheduleGapWarning({ eventName: 'workflow_dispatch', runId: 20, runs }),
    ).toBeUndefined();
  });

  it('measures the gap from now for the CI of a push, without a run of its own', () => {
    vi.useFakeTimers();
    const runs = [scheduledRun({ id: 9, createdAt: '2026-10-19T06:37:00Z' })];
    // 36 hours after the last run of the window, the window of the next day has passed empty, even
    // with the delays of GitHub
    vi.setSystemTime(new Date('2026-10-20T18:37:00Z'));
    expect(getScheduleGapWarning({ eventName: 'push', runs })).toBeUndefined();
    vi.setSystemTime(new Date('2026-10-20T18:38:00Z'));
    expect(getScheduleGapWarning({ eventName: 'push', runs })).toMatch(
      /^No scheduled run of deploy-production\.yml for 36 hours, since 2026-10-19T06:37:00\.000Z/,
    );
    expect(getScheduleGapWarning({ eventName: 'push', runs: [] })).toMatch(
      /^No scheduled run of deploy-production\.yml has ever started/,
    );
  });

  it('leaves out the runs created after this one', () => {
    const laterRun = scheduledRun({ id: 11, createdAt: '2026-10-19T04:37:00Z' });
    const runs = [laterRun, thisRun, scheduledRun({ id: 9, createdAt: '2026-10-17T06:37:00Z' })];
    expect(getScheduleGapWarning({ eventName: 'schedule', runId: 10, runs })).toContain(
      'for 45 hours',
    );
  });

  it('warns without any parameter, as for a run started by hand', () => {
    expect(getScheduleGapWarning()).toBe(
      'No scheduled run of deploy-production.yml has ever started: check that the Cloudflare trigger is deployed with its token (docs/deployment.md), that the workflow is enabled in the Actions tab, and that its crons are on the default branch.',
    );
  });
});

describe('getTriggerGapWarning', () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  /** A run of the crons on each morning from 2026-10-18 to 2026-10-20, newest first. */
  const cronRuns = [
    scheduledRun({ id: 30, createdAt: '2026-10-20T09:29:00Z' }),
    scheduledRun({ id: 20, createdAt: '2026-10-19T09:29:00Z' }),
    scheduledRun({ id: 10, createdAt: '2026-10-18T09:29:00Z' }),
  ];

  /** The warning of the CI of a push at `now`, after a last run of the trigger at `createdAt`. */
  const warningAt = ({ now, createdAt = '2026-10-19T04:05:00Z' }) => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date(now));
    return getTriggerGapWarning({
      runs: mergeScheduledRuns({ cronRuns, manualRuns: [triggerRun({ id: 19, createdAt })] }),
    });
  };

  it.each(['2026-10-20T15:05:00Z', '2026-10-20T16:05:00Z'])(
    'stays quiet up to 36 hours after the last run of the trigger (%s)',
    now => {
      expect(warningAt({ now })).toBeUndefined();
    },
  );

  it('warns from more than 36 hours after the last run of the trigger, while the crons go on', () => {
    expect(warningAt({ now: '2026-10-20T16:05:01Z' })).toBeDefined();
    expect(warningAt({ now: '2026-10-20T17:05:00Z' })).toBe(
      `The Cloudflare trigger has not started a run of deploy-production.yml since 2026-10-19T04:05:00.000Z, while the crons of GitHub started 2 runs, which deploy hours late: renew its dispatch token, read its logs in Cloudflare (docs/deployment.md). ${RUNS_URL}/19`,
    );
  });

  it('stays quiet when no cron started a run since the last one of the trigger', () => {
    // getScheduleGapWarning reports a schedule that stopped altogether
    expect(
      warningAt({ now: '2026-10-22T17:05:00Z', createdAt: '2026-10-20T10:00:00Z' }),
    ).toBeUndefined();
  });

  it('counts a single run of the crons', () => {
    expect(warningAt({ now: '2026-10-21T17:05:00Z', createdAt: '2026-10-20T04:05:00Z' })).toContain(
      'started 1 run, which',
    );
  });

  it('warns a run of the crons when the trigger missed its mornings', () => {
    const thisRun = scheduledRun({ id: 40, createdAt: '2026-10-21T04:07:00Z' });
    const runs = [thisRun, ...cronRuns, triggerRun({ id: 9, createdAt: '2026-10-18T04:05:00Z' })];
    expect(getTriggerGapWarning({ runId: 40, runs })).toMatch(
      /^The Cloudflare trigger has not started a run of deploy-production\.yml since 2026-10-18T04:05:00\.000Z, while the crons of GitHub started 4 runs/,
    );
  });

  it('stays quiet for a run of the trigger itself', () => {
    const thisRun = triggerRun({ id: 40, createdAt: '2026-10-21T04:05:00Z' });
    expect(getTriggerGapWarning({ runId: 40, runs: [thisRun, ...cronRuns] })).toBeUndefined();
  });

  it('leaves out the runs created after this one', () => {
    const runs = [
      triggerRun({ id: 41, createdAt: '2026-10-21T04:35:00Z' }),
      scheduledRun({ id: 40, createdAt: '2026-10-21T04:07:00Z' }),
      ...cronRuns,
      triggerRun({ id: 9, createdAt: '2026-10-18T04:05:00Z' }),
    ];
    expect(getTriggerGapWarning({ runId: 40, runs })).toContain('since 2026-10-18T04:05:00.000Z');
  });

  describe('without any run of the trigger', () => {
    it('stays quiet while the runs of the crons go back 36 hours or less', () => {
      vi.useFakeTimers();
      vi.setSystemTime(new Date('2026-10-19T21:29:00Z'));
      expect(getTriggerGapWarning({ runs: cronRuns })).toBeUndefined();
      vi.setSystemTime(new Date('2026-10-19T21:29:01Z'));
      expect(getTriggerGapWarning({ runs: cronRuns })).toBeDefined();
    });

    it('warns from the oldest run of the crons', () => {
      vi.useFakeTimers();
      vi.setSystemTime(new Date('2026-10-20T10:00:00Z'));
      expect(getTriggerGapWarning({ runs: cronRuns })).toBe(
        'The Cloudflare trigger has not started any run of deploy-production.yml since at least 2026-10-18T09:29:00.000Z, while the crons of GitHub started 3 runs, which deploy hours late: deploy the trigger with a valid dispatch token (docs/deployment.md).',
      );
    });
  });

  it.each([[[]], [undefined]])('stays quiet without any scheduled run (%o)', runs => {
    expect(getTriggerGapWarning({ runs })).toBeUndefined();
  });

  it('stays quiet without any parameter', () => {
    expect(getTriggerGapWarning()).toBeUndefined();
  });

  it('stays quiet for an invalid date', () => {
    expect(getTriggerGapWarning({ runs: cronRuns, date: new Date('x') })).toBeUndefined();
  });
});

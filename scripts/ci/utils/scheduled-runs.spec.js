import { readFileSync } from 'node:fs';

import {
  DEPLOY_RUNS_PAGE_SIZE,
  DEPLOY_START_MINUTES,
  MINUTES_PER_DAY,
  MINUTES_PER_HOUR,
  SCHEDULE_GAP_WARNING_HOURS,
  SCHEDULED_INPUT,
  SCHEDULED_RUN_TITLE,
} from '../constants/schedule.mjs';
import {
  fetchScheduledRuns,
  getEarlierRuns,
  getRunMoment,
  isScheduledRun,
  mergeScheduledRuns,
} from './scheduled-runs.mjs';
import { apiRun, scheduledRun, stubGitHub, stubGitHubEnv, triggerRun } from './testUtils.js';

describe('mergeScheduledRuns', () => {
  it('keeps the runs of the crons and those of the trigger, newest first', () => {
    const cronRuns = [
      scheduledRun({ id: 4, createdAt: '2026-10-20T04:37:00Z' }),
      scheduledRun({ id: 1, createdAt: '2026-10-19T04:07:00Z' }),
    ];
    const manualRuns = [
      triggerRun({ id: 3, createdAt: '2026-10-20T04:35:00Z' }),
      scheduledRun({ id: 5, createdAt: '2026-10-20T04:20:00Z', title: 'Deploy to production' }),
      triggerRun({ id: 2, createdAt: '2026-10-20T04:05:00Z' }),
      scheduledRun({ id: 6, createdAt: '2026-10-19T12:00:00Z' }),
    ];
    expect(mergeScheduledRuns({ cronRuns, manualRuns }).map(run => run.id)).toEqual([4, 3, 2, 1]);
  });

  it.each([[{}], [undefined], [{ cronRuns: [], manualRuns: [] }]])(
    'returns an empty list without runs (%o)',
    params => {
      expect(mergeScheduledRuns(params)).toEqual([]);
    },
  );

  it('reads the runs of one event alone', () => {
    const cronRun = scheduledRun({ id: 1, createdAt: '2026-10-19T04:07:00Z' });
    const ownRun = triggerRun({ id: 2, createdAt: '2026-10-19T04:05:00Z' });
    expect(mergeScheduledRuns({ cronRuns: [cronRun] })).toEqual([cronRun]);
    expect(mergeScheduledRuns({ manualRuns: [ownRun] })).toEqual([ownRun]);
  });
});

describe('fetchScheduledRuns', () => {
  const API_URL = 'https://api.github.com/repos/AIssoufi/issoufi.fr/actions/workflows';

  /** A run of the REST API answer, as GitHub writes it. */
  const scheduledApiRun = ({ id, createdAt, title = 'Deploy to production' }) =>
    apiRun({ id, created_at: createdAt, display_title: title });

  /** Route of the runs of deploy-production.yml. */
  const RUNS_ROUTE = 'GET /actions/workflows/deploy-production.yml/runs';

  beforeEach(() => {
    stubGitHubEnv();
  });

  afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
  });

  it('reads the runs of the crons and those of the trigger, newest first', async () => {
    const requests = stubGitHub({
      [`${RUNS_ROUTE}?event=schedule&per_page=20`]: [
        {
          body: { workflow_runs: [scheduledApiRun({ id: 1, createdAt: '2026-10-20T04:07:00Z' })] },
        },
      ],
      [`${RUNS_ROUTE}?event=workflow_dispatch&per_page=20`]: [
        {
          body: {
            workflow_runs: [
              scheduledApiRun({
                id: 3,
                createdAt: '2026-10-20T04:35:00Z',
                title: SCHEDULED_RUN_TITLE,
              }),
              scheduledApiRun({ id: 2, createdAt: '2026-10-20T04:10:00Z' }),
            ],
          },
        },
      ],
    });
    const runs = await fetchScheduledRuns({ perPage: 20 });
    expect(runs.map(run => run.id)).toEqual([3, 1]);
    expect(requests.map(({ url }) => url).sort()).toEqual([
      `${API_URL}/deploy-production.yml/runs?event=schedule&per_page=20`,
      `${API_URL}/deploy-production.yml/runs?event=workflow_dispatch&per_page=20`,
    ]);
  });

  it('reads another repository with another token', async () => {
    const requests = stubGitHub({
      'GET /repos/owner/repo/actions/workflows/deploy-production.yml/runs': [
        { body: { workflow_runs: [] } },
      ],
    });
    await fetchScheduledRuns({ perPage: 5, repository: 'owner/repo', token: 'other' });
    expect(requests).toHaveLength(2);
    for (const { url, headers } of requests) {
      expect(url).toMatch(/^https:\/\/api\.github\.com\/repos\/owner\/repo\//);
      expect(headers.Authorization).toBe('Bearer other');
    }
  });

  it('throws when the API answers with an error', async () => {
    stubGitHub({ [RUNS_ROUTE]: [{ status: 500, body: {} }] });
    await expect(fetchScheduledRuns({ perPage: 20 })).rejects.toThrow(
      'The GitHub API answered 500',
    );
  });
});

describe('isScheduledRun', () => {
  it.each([
    ['a run of a cron', { eventName: 'schedule' }],
    ['a cron run with the input', { eventName: 'schedule', hasScheduledInput: true }],
    ['a run of the trigger', { eventName: 'workflow_dispatch', hasScheduledInput: true }],
  ])('is true for %s', (_case, params) => {
    expect(isScheduledRun(params)).toBe(true);
  });

  it.each([
    ['a run by hand without the input', { eventName: 'workflow_dispatch' }],
    [
      'a run by hand with the input off',
      { eventName: 'workflow_dispatch', hasScheduledInput: false },
    ],
    [
      'an input that is not a boolean',
      { eventName: 'workflow_dispatch', hasScheduledInput: 'true' },
    ],
    ['a push with the input', { eventName: 'push', hasScheduledInput: true }],
    ['an empty event', { eventName: '' }],
    ['a missing event', {}],
    ['missing params', undefined],
  ])('is false for %s', (_case, params) => {
    expect(isScheduledRun(params)).toBe(false);
  });
});

describe('getRunMoment', () => {
  const NOW = new Date('2026-10-20T08:00:00Z');
  const runs = [
    scheduledRun({ id: 2, createdAt: '2026-10-20T04:37:00Z' }),
    scheduledRun({ id: 1, createdAt: '2026-10-20T04:07:00Z' }),
  ];

  beforeEach(() => {
    vi.useFakeTimers({ now: NOW });
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('keeps the given date, even when the run is among the runs', () => {
    const date = new Date('2026-10-20T05:00:00Z');
    expect(getRunMoment({ runId: 1, runs, date })).toBe(date);
  });

  it('reads the creation date of the run among the runs', () => {
    expect(getRunMoment({ runId: 1, runs })).toEqual(new Date('2026-10-20T04:07:00Z'));
  });

  it.each([
    ['a run missing from the runs', { runId: 3, runs }],
    ['no run identifier', { runs }],
    ['no runs', { runId: 1 }],
    ['empty runs', { runId: 1, runs: [] }],
    ['missing params', undefined],
  ])('falls back to now for %s', (_case, params) => {
    expect(getRunMoment(params)).toEqual(NOW);
  });
});

describe('getEarlierRuns', () => {
  const moment = new Date('2026-10-20T04:37:00Z');
  const runs = [
    scheduledRun({ id: 4, createdAt: '2026-10-20T05:07:00Z' }),
    scheduledRun({ id: 3, createdAt: '2026-10-20T04:37:00Z' }),
    scheduledRun({ id: 2, createdAt: '2026-10-20T04:36:59Z' }),
    scheduledRun({ id: 1, createdAt: '2026-10-19T04:07:00Z' }),
  ];

  it('keeps the runs created before the moment, in their order', () => {
    expect(getEarlierRuns({ runs, moment }).map(run => run.id)).toEqual([2, 1]);
  });

  it('leaves out this run, even when it was created before the moment', () => {
    expect(getEarlierRuns({ runId: 2, runs, moment }).map(run => run.id)).toEqual([1]);
  });

  it('leaves out a run created at the moment itself', () => {
    const atMoment = getEarlierRuns({ runs, moment }).filter(run => run.id === 3);
    expect(atMoment).toEqual([]);
  });

  it.each([
    ['no runs', { moment }],
    ['empty runs', { runs: [], moment }],
    ['an invalid moment', { runs, moment: new Date('not a date') }],
  ])('returns an empty list for %s', (_case, params) => {
    expect(getEarlierRuns(params)).toEqual([]);
  });
});

describe('the scheduled runs started by hand in deploy-production.yml', () => {
  const workflow = readFileSync('.github/workflows/deploy-production.yml', 'utf8');
  const lines = workflow.split('\n');
  /** Escapes the characters of a text that a regular expression reads as syntax. */
  const escapeRegExp = text => text.replace(/[.*+?^${}()|[\]\\]/g, String.raw`\$&`);
  // A dispatch with the input, but not a dry run
  const condition = `inputs.${SCHEDULED_INPUT} && !inputs.dry_run`;

  it('get the title by which the schedule check finds them', () => {
    expect(lines).toContain(
      `run-name: \${{ ${condition} && '${SCHEDULED_RUN_TITLE}' || github.workflow }}`,
    );
  });

  it('come from a boolean input of workflow_dispatch', () => {
    const input = new RegExp(
      String.raw`^ {6}${escapeRegExp(SCHEDULED_INPUT)}:\n(?: {8}.*\n)*? {8}type: boolean\n {8}default: false$`,
      'm',
    );
    expect(workflow).toMatch(input);
  });

  it('tell the schedule check that they are scheduled, under the same condition as the title', () => {
    const env = new RegExp(
      String.raw`run: node scripts/ci/check-deploy-schedule\.mjs\n(?: {8}.*\n)*? {10}SCHEDULED: ` +
        escapeRegExp(`\${{ ${condition} }}`) +
        '$',
      'm',
    );
    expect(workflow).toMatch(env);
  });
});

describe('the crons of deploy-production.yml', () => {
  const workflow = readFileSync('.github/workflows/deploy-production.yml', 'utf8');
  const crons = [...workflow.matchAll(/^\s*- cron: '([^']+)'$/gm)].map(match => match[1]);

  /**
   * The moments of the day, in minutes after midnight UTC, when a daily cron written
   * `<minutes, comma-separated> <hour or first-last hours> * * *` fires.
   */
  const getFireMinutes = cron => {
    const [minutes, hours] = cron.split(' ');
    const [firstHour, lastHour = firstHour] = hours.split('-').map(Number);
    return Array.from(
      { length: lastHour - firstHour + 1 },
      (_, index) => firstHour + index,
    ).flatMap(hour => minutes.split(',').map(minute => hour * MINUTES_PER_HOUR + Number(minute)));
  };
  const fireMinutes = crons.flatMap(getFireMinutes).sort((first, second) => first - second);

  it('fire every day, in the shape that the other tests read', () => {
    expect(crons.length).toBeGreaterThan(0);
    for (const cron of crons) expect(cron).toMatch(/^\d+(,\d+)* \d+(-\d+)? \* \* \*$/);
  });

  it('fire off the hour, so that GitHub drops fewer of their runs', () => {
    for (const minutes of fireMinutes) expect(minutes % MINUTES_PER_HOUR).not.toBe(0);
  });

  it.each([
    ['summer', 2 * MINUTES_PER_HOUR],
    ['winter', MINUTES_PER_HOUR],
  ])('start at least two runs from 6:00 in Paris in %s', (_, offsetMinutes) => {
    const dueRuns = fireMinutes.filter(minutes => {
      const localMinutes = minutes + offsetMinutes;
      return localMinutes >= DEPLOY_START_MINUTES;
    });
    expect(dueRuns.length).toBeGreaterThanOrEqual(2);
  });

  it('start fewer runs a day than the schedule check reads', () => {
    expect(fireMinutes.length).toBeLessThan(DEPLOY_RUNS_PAGE_SIZE);
  });

  it('leave a gap over the warning threshold only after a day without any run', () => {
    const windowMinutes = fireMinutes.at(-1) - fireMinutes[0];
    const thresholdMinutes = SCHEDULE_GAP_WARNING_HOURS * MINUTES_PER_HOUR;
    // From the first run of a day to the last run of the next
    expect(MINUTES_PER_DAY + windowMinutes).toBeLessThan(thresholdMinutes);
    // From the last run of a day to the first run two days later
    expect(2 * MINUTES_PER_DAY - windowMinutes).toBeGreaterThan(thresholdMinutes);
  });
});

import {
  describeUnpassedChecks,
  fetchUnpassedChecks,
  findUnpassedChecks,
  readCheckRuns,
  readRequiredChecks,
} from './required-checks.mjs';
import { REPOSITORY, SHA, stubGitHub, stubGitHubEnv } from './testUtils.js';

const REPOSITORY_API_URL = `https://api.github.com/repos/${REPOSITORY}`;

/** A rule of the REST API answer that requires the given status checks. */
const requiredChecksRule = (...contexts) => ({
  type: 'required_status_checks',
  parameters: {
    strict_required_status_checks_policy: false,
    required_status_checks: contexts.map(context => ({ context, integration_id: 15368 })),
  },
});

/** A check run, as readCheckRuns returns it, by default passed. */
const checkRun = ({ name, status = 'completed', conclusion = 'success' }) => ({
  name,
  status,
  conclusion,
});

describe('readRequiredChecks', () => {
  it('reads the checks that the rules of a branch require', () => {
    const rules = [
      { type: 'deletion', parameters: null },
      requiredChecksRule('format', 'lint'),
      { type: 'pull_request', parameters: { required_approving_review_count: 0 } },
      requiredChecksRule('lint', 'build'),
    ];
    expect(readRequiredChecks(rules)).toEqual(['format', 'lint', 'build']);
  });

  it('leaves out the checks it cannot read', () => {
    const rule = requiredChecksRule('format');
    rule.parameters.required_status_checks.push(null, { context: '' }, { context: 42 }, {});
    expect(readRequiredChecks([rule, null, { type: 'required_status_checks' }])).toEqual([
      'format',
    ]);
  });

  it.each([
    undefined,
    null,
    {},
    [],
    [{ type: 'deletion' }],
    [{ type: 'required_status_checks', parameters: { required_status_checks: 'lint' } }],
  ])('returns an empty list for %o', rules => {
    expect(readRequiredChecks(rules)).toEqual([]);
  });
});

describe('readCheckRuns', () => {
  it('reads the name, status and conclusion of each check run', () => {
    const response = {
      total_count: 2,
      check_runs: [
        { id: 1, name: 'lint', status: 'completed', conclusion: 'success', app: { id: 15368 } },
        { id: 2, name: 'build', status: 'in_progress', conclusion: null },
      ],
    };
    expect(readCheckRuns(response)).toEqual([
      checkRun({ name: 'lint' }),
      checkRun({ name: 'build', status: 'in_progress', conclusion: null }),
    ]);
  });

  it('leaves out the check runs it cannot read, and reads a missing conclusion as null', () => {
    const response = {
      check_runs: [
        null,
        { name: 'lint' },
        { status: 'completed' },
        { name: 'build', status: 'queued' },
      ],
    };
    expect(readCheckRuns(response)).toEqual([
      checkRun({ name: 'build', status: 'queued', conclusion: null }),
    ]);
  });

  it.each([42, {}, false, ''])('reads a conclusion that names none (%o) as null', conclusion => {
    const response = { check_runs: [{ name: 'lint', status: 'completed', conclusion }] };
    expect(readCheckRuns(response)).toEqual([
      checkRun({ name: 'lint', status: 'completed', conclusion: null }),
    ]);
  });

  it.each([undefined, null, {}, { check_runs: null }, { check_runs: {} }])(
    'returns an empty list for %o',
    response => {
      expect(readCheckRuns(response)).toEqual([]);
    },
  );
});

describe('findUnpassedChecks', () => {
  it('names the required checks that did not pass, and why', () => {
    const checkRuns = [
      checkRun({ name: 'lint' }),
      checkRun({ name: 'build', status: 'in_progress', conclusion: null }),
      checkRun({ name: 'test', conclusion: 'failure' }),
      checkRun({ name: 'commits', conclusion: null }),
      checkRun({ name: 'Cloudflare Pages', conclusion: 'failure' }),
    ];
    expect(
      findUnpassedChecks({
        requiredChecks: ['format', 'lint', 'build', 'test', 'commits'],
        checkRuns,
      }),
    ).toEqual([
      'format (missing)',
      'build (in_progress)',
      'test (failure)',
      'commits (no conclusion)',
    ]);
  });

  it.each(['success', 'neutral', 'skipped'])('accepts a check that ended with %s', conclusion => {
    expect(
      findUnpassedChecks({
        requiredChecks: ['lint'],
        checkRuns: [checkRun({ name: 'lint', conclusion })],
      }),
    ).toEqual([]);
  });

  it('accepts a check that passed in one of its runs', () => {
    const checkRuns = [
      checkRun({ name: 'lint', conclusion: 'failure' }),
      checkRun({ name: 'lint' }),
    ];
    expect(findUnpassedChecks({ requiredChecks: ['lint'], checkRuns })).toEqual([]);
  });

  it('names the first run of a check that never passed', () => {
    const checkRuns = [
      checkRun({ name: 'lint', conclusion: 'cancelled' }),
      checkRun({ name: 'lint', conclusion: 'failure' }),
    ];
    expect(findUnpassedChecks({ requiredChecks: ['lint'], checkRuns })).toEqual([
      'lint (cancelled)',
    ]);
  });

  it('returns an empty list without any required check', () => {
    expect(findUnpassedChecks({ checkRuns: [checkRun({ name: 'lint' })] })).toEqual([]);
    expect(findUnpassedChecks({})).toEqual([]);
  });

  it('names every required check as missing without any check run', () => {
    expect(findUnpassedChecks({ requiredChecks: ['format', 'lint'] })).toEqual([
      'format (missing)',
      'lint (missing)',
    ]);
  });
});

describe('describeUnpassedChecks', () => {
  it('names the checks', () => {
    expect(describeUnpassedChecks(['format (missing)', 'lint (failure)'])).toBe(
      'the required checks format (missing), lint (failure) did not pass',
    );
  });

  it.each([[[]], [undefined]])('gives an empty text for %o', unpassedChecks => {
    expect(describeUnpassedChecks(unpassedChecks)).toBe('');
  });
});

describe('fetchUnpassedChecks', () => {
  beforeEach(() => {
    stubGitHubEnv();
  });

  afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
  });

  /** Answers the rules of develop and the check runs of the commit with the given answers. */
  const stubChecks = ({ rules, checkRuns }) =>
    stubGitHub({
      'GET /rules/branches/develop': [rules],
      [`GET /commits/${SHA}/check-runs`]: [checkRuns],
    });

  it('names the required checks of the branch that the commit has not passed', async () => {
    const requests = stubChecks({
      rules: { body: [requiredChecksRule('format', 'lint', 'build')] },
      checkRuns: {
        body: {
          check_runs: [
            { name: 'lint', status: 'completed', conclusion: 'success' },
            { name: 'build', status: 'completed', conclusion: 'failure' },
          ],
        },
      },
    });
    await expect(fetchUnpassedChecks({ branch: 'develop', sha: SHA })).resolves.toEqual([
      'format (missing)',
      'build (failure)',
    ]);
    const urls = requests.map(({ url }) => url).sort();
    expect(urls).toEqual([
      `${REPOSITORY_API_URL}/commits/${SHA}/check-runs?per_page=100`,
      `${REPOSITORY_API_URL}/rules/branches/develop`,
    ]);
  });

  it('throws when the API answers with an error', async () => {
    stubChecks({ rules: { status: 403, body: {} }, checkRuns: { status: 403, body: {} } });
    await expect(fetchUnpassedChecks({ branch: 'develop', sha: SHA })).rejects.toThrow(
      'The GitHub API answered 403',
    );
  });

  it.each([
    [{ branch: 'develop', sha: '58ff9ea' }, '"58ff9ea" against "develop"'],
    [{ branch: '', sha: SHA }, `"${SHA}" against ""`],
    [{}, '"" against ""'],
  ])('throws without asking the API for %o', async (params, details) => {
    const requests = stubChecks({ rules: { body: [] }, checkRuns: { body: { check_runs: [] } } });
    await expect(fetchUnpassedChecks(params)).rejects.toThrow(
      `Cannot read the checks of ${details}`,
    );
    expect(requests).toEqual([]);
  });
});

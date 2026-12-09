// @ts-check
import {
  CHECK_RUNS_PAGE_SIZE,
  PASSING_CHECK_CONCLUSIONS,
  REQUIRED_STATUS_CHECKS_RULE,
} from '../constants/mergeability.mjs';
import { RUN_COMPLETED_STATUS } from '../constants/workflow-runs.mjs';
import { isCommitSha } from './commit-sha.mjs';
import { requestRepositoryApi } from './github-api.mjs';

/**
 * Reads the names of the status checks that the rules of a branch require, from the answer of the
 * REST API endpoint that lists the rules applying to it.
 * @param {unknown} rules - Parsed JSON answer, a list of rules with their `type` and
 * `parameters`.
 * @returns {string[]} The names, e.g. `['format', 'lint']`, in their order and without
 * duplicates, or an empty list when no rule requires a check or the answer is not a list.
 * @example
 * readRequiredChecks([
 *   {
 *     type: 'required_status_checks',
 *     parameters: { required_status_checks: [{ context: 'lint' }] },
 *   },
 * ]); // ['lint']
 */
export const readRequiredChecks = rules => {
  if (!Array.isArray(rules)) return [];

  const names = rules
    .filter(rule => rule?.type === REQUIRED_STATUS_CHECKS_RULE)
    .flatMap(rule => {
      const checks = rule.parameters?.required_status_checks;
      return Array.isArray(checks) ? checks.map(check => check?.context) : [];
    })
    .filter(name => typeof name === 'string' && name !== '');
  return [...new Set(names)];
};

/**
 * A check run of a commit, as {@link readCheckRuns} reads it.
 * @typedef {object} CheckRun
 * @property {string} name - Name of the check, which a required status check matches, e.g.
 * `lint`.
 * @property {string} status - `queued`, `in_progress`, `completed`…
 * @property {string | null} conclusion - `success`, `failure`, `skipped`…, or `null` while it has
 * not finished, or when the API gives no text for it.
 */

/**
 * Tells whether a conclusion of a check run is a text that names it.
 * @param {unknown} conclusion - The conclusion, as the API writes it.
 * @returns {conclusion is string} False for `null`, an empty text or any other value.
 */
const isConclusion = conclusion => typeof conclusion === 'string' && conclusion !== '';

/**
 * Reads the check runs of a commit from the answer of the REST API endpoint that lists them.
 * @param {unknown} response - Parsed JSON answer, with its `check_runs` list.
 * @returns {CheckRun[]} The check runs that have a name and a status, or an empty list when the
 * list is missing. A conclusion that is missing, empty or not a text reads as `null`.
 * @example
 * readCheckRuns({ check_runs: [{ name: 'lint', status: 'completed', conclusion: 'success' }] });
 * // [{ name: 'lint', status: 'completed', conclusion: 'success' }]
 */
export const readCheckRuns = response => {
  const checkRuns = /** @type {Record<string, unknown> | null | undefined} */ (response)
    ?.check_runs;
  if (!Array.isArray(checkRuns)) return [];

  return checkRuns.flatMap(checkRun => {
    const { name, status, conclusion } = checkRun ?? {};
    const isCheckRun = typeof name === 'string' && typeof status === 'string';
    if (!isCheckRun) return [];

    return [{ name, status, conclusion: isConclusion(conclusion) ? conclusion : null }];
  });
};

/**
 * Tells whether a check run satisfies a required status check: completed with one of the
 * {@link PASSING_CHECK_CONCLUSIONS}.
 * @param {CheckRun} checkRun - The check run.
 * @returns {boolean} False while it has not finished.
 */
const isPassingCheckRun = checkRun =>
  checkRun.status === RUN_COMPLETED_STATUS &&
  PASSING_CHECK_CONCLUSIONS.includes(checkRun.conclusion ?? '');

/**
 * Parameters of {@link findUnpassedChecks}.
 * @typedef {object} FindUnpassedChecksParams
 * @property {string[]} [requiredChecks] - Names of the required status checks, from
 * {@link readRequiredChecks}.
 * @property {CheckRun[]} [checkRuns] - Check runs of the head commit, from {@link readCheckRuns}.
 */

/**
 * Names the required status checks that a commit has not passed, and why.
 * @param {FindUnpassedChecksParams} params
 * @returns {string[]} Each one with what GitHub sees of it: `format (missing)` without a check run
 * of that name, `build (in_progress)` while it runs, `test (failure)` when it did not pass. Empty
 * when every required check passed, or when none is required.
 * @example
 * findUnpassedChecks({ requiredChecks: ['format', 'lint'], checkRuns: [passingLint] });
 * // ['format (missing)']
 */
export const findUnpassedChecks = ({ requiredChecks = [], checkRuns = [] }) =>
  requiredChecks.flatMap(name => {
    const runsOfCheck = checkRuns.filter(checkRun => checkRun.name === name);
    if (runsOfCheck.some(isPassingCheckRun)) return [];

    const [latest] = runsOfCheck;
    if (!latest) return [`${name} (missing)`];
    if (latest.status !== RUN_COMPLETED_STATUS) return [`${name} (${latest.status})`];

    return [`${name} (${latest.conclusion ?? 'no conclusion'})`];
  });

/**
 * Parameters of {@link fetchUnpassedChecks}.
 * @typedef {object} FetchUnpassedChecksParams
 * @property {string} branch - Base branch of the pull request, whose rules name the required
 * checks, e.g. `develop`.
 * @property {string} sha - Full SHA of the head commit of the pull request.
 * @property {string} [apiUrl] - REST API of GitHub. Defaults to the `GITHUB_API_URL` variable.
 * @property {string} [repository] - Repository as `owner/name`. Defaults to the
 * `GITHUB_REPOSITORY` variable.
 * @property {string} [token] - Token to read the rules and the check runs with, which needs the
 * `checks: read` permission. Defaults to the `GITHUB_TOKEN` variable.
 */

/**
 * Asks the REST API of GitHub which status checks the rules of a branch require, and which of them
 * a commit has not passed, to say why a pull request cannot merge.
 * @param {FetchUnpassedChecksParams} params
 * @returns {Promise<string[]>} The required checks that did not pass, as
 * {@link findUnpassedChecks} writes them.
 * @throws {Error} When the branch or the SHA is invalid, or when the API answers with an error
 * status.
 * @example
 * await fetchUnpassedChecks({ branch: 'develop', sha }); // ['format (missing)', …]
 */
export const fetchUnpassedChecks = async ({ branch, sha, ...api }) => {
  const hasBranch = typeof branch === 'string' && branch !== '';
  if (!hasBranch || !isCommitSha(sha)) {
    throw new Error(`Cannot read the checks of "${sha ?? ''}" against "${branch ?? ''}"`);
  }

  const [rules, checkRuns] = await Promise.all([
    requestRepositoryApi({ ...api, path: `/rules/branches/${encodeURIComponent(branch)}` }),
    requestRepositoryApi({
      ...api,
      path: `/commits/${sha}/check-runs`,
      query: { per_page: String(CHECK_RUNS_PAGE_SIZE) },
    }),
  ]);
  return findUnpassedChecks({
    requiredChecks: readRequiredChecks(rules),
    checkRuns: readCheckRuns(checkRuns),
  });
};

/**
 * Names the required checks that did not pass, for a message.
 * @param {string[]} [unpassedChecks] - The checks, from {@link findUnpassedChecks}.
 * @returns {string} `the required checks <names> did not pass`, or an empty text without any.
 * @example
 * describeUnpassedChecks(['format (missing)']);
 * // 'the required checks format (missing) did not pass'
 */
export const describeUnpassedChecks = (unpassedChecks = []) =>
  unpassedChecks.length === 0
    ? ''
    : `the required checks ${unpassedChecks.join(', ')} did not pass`;

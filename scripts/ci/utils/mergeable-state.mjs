// @ts-check
import {
  MERGEABLE_STATES,
  MERGEABLE_WAIT_ATTEMPTS,
  MERGEABLE_WAIT_DELAY_MS,
} from '../constants/mergeability.mjs';
import { isCommitSha } from './commit-sha.mjs';
import { requestRepositoryApi } from './github-api.mjs';
import { isPositiveInteger } from './numbers.mjs';

/**
 * Whether a pull request can merge, as {@link readPullRequestState} reads it.
 * @typedef {object} PullRequestState
 * @property {string} sha - Full SHA of its head commit.
 * @property {string} mergeableState - Its `mergeable_state`: `clean`, `blocked`, `unknown`…
 */

/**
 * Reads the head commit and the `mergeable_state` of a pull request from an answer of the REST
 * API.
 * @param {unknown} value - The pull request, as the API writes it.
 * @returns {PullRequestState | undefined} Its state, or `undefined` when the value is not an
 * object, or lacks its head commit or its `mergeable_state`.
 * @example
 * readPullRequestState({ head: { sha }, mergeable_state: 'clean' });
 * // { sha, mergeableState: 'clean' }
 */
export const readPullRequestState = value => {
  const isObject = typeof value === 'object' && value !== null;
  if (!isObject) return undefined;

  const { head, mergeable_state: mergeableState } =
    /** @type {{ head?: { sha?: unknown } | null, mergeable_state?: unknown }} */ (value);
  const sha = head?.sha;
  const isState = isCommitSha(sha) && typeof mergeableState === 'string' && mergeableState !== '';
  return isState ? { sha, mergeableState } : undefined;
};

/**
 * Tells whether a `mergeable_state` lets the pull request merge ({@link MERGEABLE_STATES}).
 * @param {unknown} mergeableState - The `mergeable_state` of the pull request.
 * @returns {boolean} False for any other value, `undefined` included.
 * @example
 * isMergeableState('clean'); // true
 * isMergeableState('blocked'); // false
 */
export const isMergeableState = mergeableState =>
  typeof mergeableState === 'string' && MERGEABLE_STATES.includes(mergeableState);

/**
 * Parameters of {@link fetchPullRequestState}.
 * @typedef {object} FetchPullRequestStateParams
 * @property {number} number - Number of the pull request.
 * @property {string} [apiUrl] - REST API of GitHub. Defaults to the `GITHUB_API_URL` variable.
 * @property {string} [repository] - Repository as `owner/name`. Defaults to the
 * `GITHUB_REPOSITORY` variable.
 * @property {string} [token] - Token to read the pull request with. Defaults to the
 * `GITHUB_TOKEN` variable.
 */

/**
 * Asks the REST API of GitHub whether a pull request can merge. The first read after a change can
 * say `unknown` while GitHub works it out.
 * @param {FetchPullRequestStateParams} params
 * @returns {Promise<PullRequestState | undefined>} Its state, or `undefined` when
 * {@link readPullRequestState} cannot read the answer.
 * @throws {Error} When the number is not a positive integer, or when the API answers with an
 * error status.
 * @example
 * await fetchPullRequestState({ number: 162 }); // { sha, mergeableState: 'blocked' }
 */
export const fetchPullRequestState = async ({ number, ...api }) => {
  if (!isPositiveInteger(number)) throw new Error(`Invalid pull request "${number ?? ''}"`);

  return readPullRequestState(await requestRepositoryApi({ ...api, path: `/pulls/${number}` }));
};

/**
 * How long {@link waitForMergeable} waits.
 * @typedef {object} MergeableWaitOptions
 * @property {number} [attempts] - Number of times the pull request is read. Defaults to
 * {@link MERGEABLE_WAIT_ATTEMPTS}.
 * @property {number} [delayMs] - Pause between two reads, in milliseconds. Defaults to
 * {@link MERGEABLE_WAIT_DELAY_MS}.
 */

/**
 * Parameters of {@link waitForMergeable}: those of {@link fetchPullRequestState}, how long to
 * wait, and the `sha` of the commit that the CI tested, which the head must keep: the wait stops
 * when the head moves away from it.
 * @typedef {FetchPullRequestStateParams & MergeableWaitOptions & { sha: string }}
 * WaitForMergeableParams
 */

/**
 * Waits until GitHub says that a pull request can merge, reading it at regular intervals: after a
 * run of the CI ends, GitHub takes a few seconds to count its checks. A read that fails is tried
 * again at the next attempt.
 * @param {WaitForMergeableParams} params
 * @returns {Promise<PullRequestState | undefined>} The state once mergeable, or once the head
 * moved from `sha`, or as last read when neither happened, or `undefined` when no answer could be
 * read, or when `attempts` is not above 0.
 * @throws {Error} At once when the number is not a positive integer, and when every read failed,
 * with the error of the last one.
 * @example
 * const state = await waitForMergeable({ number: 162, sha });
 * isMergeableState(state?.mergeableState); // true once GitHub counted the checks
 */
export const waitForMergeable = async ({
  sha,
  attempts = MERGEABLE_WAIT_ATTEMPTS,
  delayMs = MERGEABLE_WAIT_DELAY_MS,
  ...params
}) => {
  if (!isPositiveInteger(params.number)) {
    throw new Error(`Invalid pull request "${params.number ?? ''}"`);
  }

  /** @type {PullRequestState | undefined} */
  let state;
  let hasRead = false;
  /** @type {unknown} */
  let lastError;
  for (let attempt = 1; attempt <= attempts; attempt += 1) {
    try {
      state = await fetchPullRequestState(params);
      hasRead = true;
    } catch (error) {
      lastError = error;
    }
    const hasHeadMoved = state !== undefined && state.sha !== sha;
    if (isMergeableState(state?.mergeableState) || hasHeadMoved) return state;
    if (attempt < attempts) await new Promise(resolve => setTimeout(resolve, delayMs));
  }

  const hasOnlyFailed = !hasRead && lastError !== undefined;
  if (hasOnlyFailed) throw lastError;
  return state;
};

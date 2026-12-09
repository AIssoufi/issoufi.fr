// @ts-check
import { UNMERGEABLE_STATE_REASONS } from '../constants/mergeability.mjs';
import { describeUnpassedChecks } from './required-checks.mjs';

/** @import { readPullRequestState } from './mergeable-state.mjs' */
/** @import { findUnpassedChecks } from './required-checks.mjs' */

/**
 * Parameters of {@link describeMergeBlock}.
 * @typedef {object} DescribeMergeBlockParams
 * @property {string} [mergeableState] - The `mergeable_state` of the pull request, from
 * {@link readPullRequestState}. Missing when it could not be read.
 * @property {string[]} [unpassedChecks] - The required checks that its head has not passed, from
 * {@link findUnpassedChecks}. Missing when they could not be read.
 */

/**
 * Says why a pull request cannot merge, for a message that names it first.
 * @param {DescribeMergeBlockParams} params
 * @returns {string} The end of a sentence, such as `is blocked by a rule of the base branch
 * (blocked): the required checks format (missing), lint (missing) did not pass`, from
 * {@link UNMERGEABLE_STATE_REASONS}.
 * @example
 * `#162 ${describeMergeBlock({ mergeableState: 'dirty', unpassedChecks: [] })}`;
 * // '#162 conflicts with its base branch (dirty)'
 */
export const describeMergeBlock = ({ mergeableState, unpassedChecks }) => {
  const reason = mergeableState
    ? `${UNMERGEABLE_STATE_REASONS[mergeableState] ?? 'cannot merge'} (${mergeableState})`
    : 'could not be read';
  const checks = describeUnpassedChecks(unpassedChecks);
  return checks === '' ? reason : `${reason}: ${checks}`;
};

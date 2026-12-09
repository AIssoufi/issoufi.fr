// @ts-check
// When a pull request can merge: its mergeable state, the checks that its rules require, and how
// long the daily release waits for it.

/**
 * Values of the `mergeable_state` of a pull request of the REST API that let it merge:
 * `clean`, every check passed; `unstable`, a check that no rule requires did not pass, such as
 * the one of the Cloudflare Pages app; `has_hooks`, a pre-receive hook will check the push.
 */
export const MERGEABLE_STATES = ['clean', 'unstable', 'has_hooks'];

/**
 * Why a pull request cannot merge, for each other value of its `mergeable_state`, written after
 * its number in a message. A value missing here gives `cannot merge`.
 * @type {Readonly<Record<string, string>>}
 */
export const UNMERGEABLE_STATE_REASONS = {
  blocked: 'is blocked by a rule of the base branch',
  behind: 'is behind its base branch, which a rule requires to be up to date',
  dirty: 'conflicts with its base branch',
  draft: 'is a draft',
  unknown: 'has not been checked by GitHub yet',
};

/**
 * Number of times the daily release reads the release pull request, once its CI passed, until
 * GitHub says it can merge, every {@link MERGEABLE_WAIT_DELAY_MS}: 5 minutes in all, while GitHub
 * takes a few seconds to count the checks of a run that just ended.
 */
export const MERGEABLE_WAIT_ATTEMPTS = 30;

/** Pause between two reads of the release pull request that waits to merge, in milliseconds. */
export const MERGEABLE_WAIT_DELAY_MS = 10_000;

/** Type of the rule of a ruleset that names the status checks required to merge. */
export const REQUIRED_STATUS_CHECKS_RULE = 'required_status_checks';

/**
 * Number of check runs of a commit that the daily release reads to name the required checks that
 * did not pass: the most the REST API gives in one page, while a run of the CI makes 15.
 */
export const CHECK_RUNS_PAGE_SIZE = 100;

/**
 * Conclusions of a completed check run that a required status check accepts, as GitHub counts
 * them.
 */
export const PASSING_CHECK_CONCLUSIONS = ['success', 'neutral', 'skipped'];

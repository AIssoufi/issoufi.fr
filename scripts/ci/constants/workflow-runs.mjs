// @ts-check
// Workflows, events and states of the runs of GitHub Actions, and how long the scripts wait for a
// run.

/** Event of a run started by a `schedule` of a workflow. */
export const SCHEDULE_EVENT = 'schedule';

/** Event of a run started by hand, from the Actions tab or `gh workflow run`. */
export const MANUAL_EVENT = 'workflow_dispatch';

/** Event of a run started by a push, the one whose CI run of develop must pass to deploy it. */
export const PUSH_EVENT = 'push';

/**
 * Event of a run started by a pull request: the only run of the CI whose checks GitHub links to
 * the pull request, so the only one that the required checks of a ruleset count.
 */
export const PULL_REQUEST_EVENT = 'pull_request';

/** Workflow whose run must pass on develop before a deploy, and that deploys main. */
export const CI_WORKFLOW_FILE = 'ci.yml';

/** Workflow that lints the title of a pull request, on each push and on each edit of it. */
const PULL_REQUEST_TITLE_WORKFLOW_FILE = 'pull-request-title.yml';

/**
 * Workflows that run on the {@link PULL_REQUEST_EVENT}, so on the release pull request. When
 * GitHub holds the run of the CI on its head, as it does for a pull request that GitHub Actions
 * opened, it holds theirs too, and the daily release approves each one. A spec checks that the
 * list names every workflow with a `pull_request` trigger.
 */
export const PULL_REQUEST_WORKFLOW_FILES = [CI_WORKFLOW_FILE, PULL_REQUEST_TITLE_WORKFLOW_FILE];

/**
 * Number of runs that the deploy asks the REST API for: the latest only, since the API lists the
 * runs of a workflow newest first.
 */
export const LATEST_RUN_PAGE_SIZE = 1;

/** Status of a workflow run that has finished, whatever its conclusion. */
export const RUN_COMPLETED_STATUS = 'completed';

/** Conclusion of a workflow run whose every job passed or was skipped on purpose. */
export const RUN_SUCCESS_CONCLUSION = 'success';

/**
 * Conclusion of a completed workflow run that GitHub holds until someone with write access
 * approves it, as it does for the pull request runs of a pull request that GitHub Actions opened.
 * Approving it starts the same run again, as a new attempt.
 */
export const RUN_ACTION_REQUIRED_CONCLUSION = 'action_required';

/**
 * Number of times the daily release and the deploy read a run of the CI before giving up, every
 * {@link RUN_WAIT_DELAY_MS}: the pull request run of the release pull request, which the release
 * may have approved, the run it starts on develop, and the run of the commit to deploy that the
 * deploy finds still going. 20 minutes in all, while a run of `ci.yml`, its preview deployment and
 * smoke test included, took about 5 minutes in October 2026.
 */
export const RUN_WAIT_ATTEMPTS = 40;

/**
 * Pause between two reads of a run of the CI that the daily release or the deploy waits for, in
 * milliseconds.
 */
export const RUN_WAIT_DELAY_MS = 30_000;

/**
 * Number of times the daily release looks for the run of the CI that the pull request event
 * started on the head of the release pull request, every
 * {@link PULL_REQUEST_RUN_LOOKUP_DELAY_MS}: GitHub creates it a few seconds after release-please
 * pushed.
 */
export const PULL_REQUEST_RUN_LOOKUP_ATTEMPTS = 6;

/** Pause between two lookups of the run of the CI of the release pull request, in milliseconds. */
export const PULL_REQUEST_RUN_LOOKUP_DELAY_MS = 10_000;

/**
 * Number of times the deploy looks for the run of the CI on the commit of develop to deploy,
 * every {@link DEVELOP_RUN_LOOKUP_DELAY_MS}, before it concludes that the CI has not run: the
 * listing of the runs filtered to a commit may show a new run minutes after GitHub created it.
 * 5 minutes in all, which covers the usual delay: on 2026-12-02, during an incident of GitHub,
 * the run of a commit just merged showed there 20 minutes after it was created, a lag that the
 * deploy leaves to the next scheduled run.
 */
export const DEVELOP_RUN_LOOKUP_ATTEMPTS = 10;

/** Pause between two lookups of the run of the CI of develop, in milliseconds. */
export const DEVELOP_RUN_LOOKUP_DELAY_MS = 30_000;

/** Milliseconds per second, to write in a log the pause before the next lookup of a run. */
export const MS_PER_SECOND = 1000;

/**
 * Number of times the deploy report looks for the CI run that the push to main started, which
 * GitHub creates a few seconds after the push.
 */
export const MAIN_CI_RUN_LOOKUP_ATTEMPTS = 6;

/** Pause between two lookups of the CI run of main, in milliseconds. */
export const MAIN_CI_RUN_LOOKUP_DELAY_MS = 5000;

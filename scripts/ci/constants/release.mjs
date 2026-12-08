// @ts-check
// Release pull request of release-please, which the daily release merges.

/**
 * Workflow that keeps the release pull request open and publishes the release once it is merged,
 * which the daily release starts by hand after merging it.
 */
export const RELEASE_WORKFLOW_FILE = 'release.yml';

/** Label that release-please gives its release pull request until the release is published. */
export const RELEASE_PENDING_LABEL = 'autorelease: pending';

/**
 * Start of the branch of the release pull request that release-please keeps open against
 * `DEVELOP_BRANCH` (`git.mjs`), such as
 * `release-please--branches--develop--components--issoufi-v3`.
 */
export const RELEASE_BRANCH_PREFIX = 'release-please--branches--develop--';

/**
 * Merge method of the release pull request: a merge commit, like every pull request merged into
 * `DEVELOP_BRANCH` (`git.mjs`).
 */
export const RELEASE_MERGE_METHOD = 'merge';

/**
 * Number of open pull requests into `DEVELOP_BRANCH` (`git.mjs`) that the daily release reads to
 * find the release pull request: the most the REST API gives in one page.
 */
export const OPEN_PULL_REQUESTS_PAGE_SIZE = 100;

/**
 * Number of times the daily release tries to merge the release pull request: release-please
 * rewrites its branch on each push to develop, which cancels the CI of the old head or makes
 * GitHub refuse its merge (409, _Head branch was modified_), as on 2026-10-19. The next attempt
 * starts again from the new head. Each attempt waits up to 26 minutes, which the timeout of the
 * release job of `deploy-production.yml` covers.
 */
export const RELEASE_MERGE_ATTEMPTS = 2;

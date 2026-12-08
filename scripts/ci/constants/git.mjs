// @ts-check
// Branches and commits of the repository.

/** Integration branch, deployed to production by `deploy-production.yml`. */
export const DEVELOP_BRANCH = 'develop';

/** Production branch, deployed to issoufi.fr by the CI on each push. */
export const MAIN_BRANCH = 'main';

/** Full SHA-1 of a git commit: 40 hexadecimal digits. */
export const COMMIT_SHA_PATTERN = /^[0-9a-f]{40}$/;

/** Number of digits of a commit SHA shown in the job summary and the notices, as git does. */
export const SHORT_SHA_LENGTH = 7;

/**
 * Format of `git log` read by the deploy report: the full SHA and the subject of each commit,
 * separated by a tab. A line is split at its first tab, so a subject keeps any tab it holds.
 */
export const COMMIT_LOG_FORMAT = '%H%x09%s';

/** Separator of the SHA and the subject in each line of {@link COMMIT_LOG_FORMAT}. */
export const COMMIT_LOG_SEPARATOR = '\t';

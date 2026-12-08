// @ts-check
// References of the actions and Docker images of the workflows, which the pin checks read.

/**
 * Start of the reference of an action that GitHub publishes, from its owner `actions`, e.g.
 * `actions/checkout@v7`. The workflows reference them by their major tag (ADR 0019): GitHub also
 * provides the runners that run every job.
 */
export const GITHUB_ACTION_PREFIX = 'actions/';

/** Start of the reference of an action of this repository, which the commit of the job pins. */
export const LOCAL_ACTION_PREFIX = './';

/** Start of the reference of a Docker image that a step runs as an action. */
export const DOCKER_ACTION_PREFIX = 'docker://';

/** End of the reference of a Docker image pinned by the SHA-256 digest of its content. */
export const DOCKER_DIGEST_PATTERN = /@sha256:[0-9a-f]{64}$/;

/** Character between an action or a reusable workflow and its tag, branch or commit SHA. */
export const ACTION_VERSION_SEPARATOR = '@';

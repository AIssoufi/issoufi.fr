// @ts-check
// Folder and keys of the workflows and actions of the repository, which the checks of the
// workflows read.

/** Folder of the workflows and of the actions of the repository, relative to the project root. */
export const GITHUB_DIR = '.github';

/** Top-level key of a workflow under which each job stands. */
export const JOBS_KEY = 'jobs';

/** Key of a step that runs an action, or of a job that calls a reusable workflow. */
export const USES_KEY = 'uses';

/** Key of the inputs that a step passes to its action. */
export const STEP_INPUTS_KEY = 'with';

/** Key of a job that runs its steps in a Docker image, named by it or by its `image:` key. */
export const CONTAINER_KEY = 'container';

/** Key of a job under which each service container stands, named by it or by its `image:` key. */
export const SERVICES_KEY = 'services';

/** Key of a job's container, or of a service, that names the Docker image it runs in. */
export const IMAGE_KEY = 'image';

/** Number of keys that hold the `container:` key of a job: `jobs` and the job. */
export const CONTAINER_KEY_DEPTH = 2;

/** Number of keys that hold the key of a service: `jobs`, the job and `services`. */
export const SERVICE_KEY_DEPTH = 3;

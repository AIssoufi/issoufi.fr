// @ts-check
// Lockfile of pnpm, from which `check-playwright-image.mjs` reads the version of Playwright.

/** Lockfile of pnpm, relative to the project root. */
export const PNPM_LOCKFILE = 'pnpm-lock.yaml';

/** Top-level key of the lockfile of pnpm under which each project lists its dependencies. */
export const LOCKFILE_IMPORTERS_LINE = 'importers:';

/** Key of a dependency of a project in the lockfile of pnpm, under which its version stands. */
export const LOCKFILE_VERSION_KEY = 'version';

/**
 * End of a version of the lockfile of pnpm that lists the peer dependencies of the package, as in
 * `10.0.1(eslint@10.12.0)`.
 */
export const LOCKFILE_PEER_SUFFIX_PATTERN = /\(.*$/;

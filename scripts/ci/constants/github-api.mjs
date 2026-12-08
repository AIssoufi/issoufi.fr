// @ts-check
// Addresses, version and headers of the GitHub REST API, and the repository it is asked about.

/** REST API of GitHub, when the `GITHUB_API_URL` variable of GitHub Actions is unset. */
export const DEFAULT_GITHUB_API_URL = 'https://api.github.com';

/** Web address of GitHub, when the `GITHUB_SERVER_URL` environment variable is unset. */
export const DEFAULT_GITHUB_SERVER_URL = 'https://github.com';

/** Version of the GitHub REST API that the scripts are written for. */
export const GITHUB_API_VERSION = '2022-11-28';

/** Media type that the GitHub REST API recommends asking for, in the `Accept` header. */
export const GITHUB_API_MEDIA_TYPE = 'application/vnd.github+json';

/**
 * `User-Agent` header of the requests to the GitHub REST API, which refuses a request without
 * one: Node.js sends its own, but the `fetch` of a Cloudflare Worker sends none, as for the
 * trigger of the daily deploy (`scripts/deploy-trigger/`). GitHub asks for the name of the app.
 */
export const GITHUB_API_USER_AGENT = 'issoufi.fr';

/** Repository named as `owner/name`, the format of the `GITHUB_REPOSITORY` variable. */
export const REPOSITORY_PATTERN = /^[\w.-]+\/[\w.-]+$/;

/** Slash at the end of a URL path, removed before another segment is added. */
export const TRAILING_SLASH_PATTERN = /\/$/;

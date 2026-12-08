// @ts-check
// Image of Playwright that the WebKit job runs in, which `check-playwright-image.mjs` checks.

/** Start of the image of Playwright, which holds its browsers and their system libraries. */
export const PLAYWRIGHT_IMAGE_PREFIX = 'mcr.microsoft.com/playwright:';

/**
 * Image of Playwright whose tag names its version, and maybe its distribution, then maybe the
 * digest of its content, e.g. `mcr.microsoft.com/playwright:v1.64.0-noble@sha256:…`: the
 * `version` and the `distribution` (`-noble`) of its tag. A tag such as `latest` does not match.
 */
export const PLAYWRIGHT_IMAGE_PATTERN =
  /^mcr\.microsoft\.com\/playwright:v(?<version>\d+\.\d+\.\d+)(?<distribution>-[a-z]+)?(?:@|$)/;

/**
 * Distribution of the tag that the check suggests for an image whose tag names no version: noble,
 * Ubuntu 24.04, as the image of the WebKit job runs.
 */
export const DEFAULT_PLAYWRIGHT_DISTRIBUTION = '-noble';

/** Package whose version the image of Playwright must run, or its browsers do not launch. */
export const PLAYWRIGHT_PACKAGE = '@playwright/test';

/** URL under which the registry of Microsoft serves the manifest of each tag of Playwright. */
export const PLAYWRIGHT_MANIFESTS_URL = 'https://mcr.microsoft.com/v2/playwright/manifests/';

/**
 * Media type of the index of a multi-platform image, whose digest the workflow pins: the registry
 * answers with it, and gives its digest in the `docker-content-digest` header.
 */
export const OCI_IMAGE_INDEX_MEDIA_TYPE = 'application/vnd.oci.image.index.v1+json';

/** Section of the docs that tells how to change the tag and the digest of the image. */
export const PLAYWRIGHT_IMAGE_DOCS = 'docs/testing.md, section "In WebKit"';

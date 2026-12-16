// @ts-check
// Screenshot comparison of `pnpm test:visual` and its report.

/**
 * Git reference whose merge base with `HEAD` the screenshot comparison (`pnpm test:visual`) takes
 * as the base of the change, unless `--base` names another: the branch that pull requests target.
 */
export const DEFAULT_VISUAL_BASE_REF = 'origin/develop';

/**
 * End of the name of the folder where the screenshot comparison checks out the base of the change,
 * as a git worktree beside the project: `issoufi.fr.ISF-35.visual-base` for the worktree
 * `issoufi.fr.ISF-35`. Each run removes it, and first the one that an interrupted run left.
 */
export const VISUAL_BASE_DIR_SUFFIX = '.visual-base';

/**
 * JSON report of the comparison of the working tree, relative to the project root: in the folder
 * of the files of the comparison of `playwright.visual.config.ts`, out of git.
 */
export const VISUAL_RESULTS_FILE = 'node_modules/.cache/visual/results.json';

/** Playwright configuration of the screenshot comparison, relative to the project root. */
export const VISUAL_CONFIG_FILE = 'playwright.visual.config.ts';

/**
 * Environment variable that tells {@link VISUAL_CONFIG_FILE} in which checkout to serve the build:
 * its `SITE_DIR_VARIABLE`, which both must name the same.
 */
export const VISUAL_SITE_DIR_VARIABLE = 'VISUAL_SITE_DIR';

/**
 * Folder of the HTML report of the screenshot comparison, relative to the project root, which the
 * CI uploads as an artifact of the same name. Ignored by git.
 */
export const VISUAL_REPORT_DIR = 'visual-report';

/**
 * Status that the JSON report of Playwright gives a test that ended as expected: here, a screen
 * that the change draws as the base did.
 */
export const EXPECTED_TEST_STATUS = 'expected';

/**
 * Ends of the names of the images that `toHaveScreenshot` attaches to a test whose screen differs
 * from the expected one: the screenshot of the base, the one of the change, and the image of
 * their differences. A screen missing from the base lacks the first.
 */
export const SCREENSHOT_DIFF_ATTACHMENT_SUFFIXES = ['-expected.png', '-actual.png', '-diff.png'];

/**
 * End of the name of the image that `toHaveScreenshot` attaches when the page never stood still
 * long enough for two screenshots in a row to match: a failure of the page, not a change.
 */
export const UNSTABLE_SCREENSHOT_ATTACHMENT_SUFFIX = '-previous.png';

/** Text that joins the titles of a test and of its groups, as the reports of Playwright do. */
export const TEST_TITLE_SEPARATOR = ' › ';

/** Pipe that would end a cell of a Markdown table, written `\|` inside a cell. */
export const TABLE_CELL_PIPE_PATTERN = /\|/g;

// @ts-check

/** Folder of the production build, relative to the project root. */
export const DIST_DIR = 'dist';

/**
 * Folder of the hashed scripts and style sheets, relative to {@link DIST_DIR}, where
 * `vite.config.ts` writes the chunks (`ASSETS_DIR` in `vite/constants.ts`): keep both equal.
 */
export const ASSETS_SUBDIR = 'assets';

/** Folder whose files Vite copies unchanged to the root of the build. */
export const PUBLIC_DIR = 'public';

/**
 * Maximum gzip size, in bytes, of all the scripts and style sheets of the build together, every
 * chunk included. In October 2026, once split per route (issue #27), they weighed 188.9 kB, of
 * which 131.3 kB in the main chunk, down from a single bundle of 225.3 kB. Drawing the burger icon
 * in CSS (issue #191) then took them from 195.1 kB to 145.9 kB: the 48.4 kB chunk of lottie-web
 * went, and the main chunk lost the animation and its hook, from 137.1 kB to 136.3 kB. The margin
 * leaves room for React 19.3, which adds about 9.3 kB, and about 15 kB more: a library as heavy
 * as lottie-web fails the build.
 */
export const SCRIPT_BUDGET_GZIP_BYTES = 170_000;

/**
 * Maximum gzip size, in bytes, of the scripts and style sheets that the home page loads before it
 * renders: those that its HTML file ({@link HOME_PAGE_FILE}) references. Tighter than
 * {@link SCRIPT_BUDGET_GZIP_BYTES}, so that code added to the main chunk fails the build even
 * when the total stays under its budget. In October 2026 the home page loaded the main chunk
 * alone, 131.9 kB; the margin leaves room for React 19.3, which adds about 9.3 kB. In December
 * 2026, at 147.4 kB, importing styled-components without the value transform of xstyled took it
 * to 141.5 kB (docs/decisions/0029-styled-components-without-xstyled-transform.md). When the
 * margin falls under about 3 kB again, the saving kept in reserve by issue #342 comes next:
 * replacing i18next and react-i18next with about 100 lines of tested code, measured there at
 * about 15 kB.
 */
export const INITIAL_LOAD_BUDGET_GZIP_BYTES = 150_000;

/**
 * Why the initial load cannot be checked when the home page ({@link HOME_PAGE_FILE}) references
 * none of the scripts of the build, written after its file name in the job summary and in the
 * error annotation.
 */
export const MISSING_INITIAL_LOAD_REASON = 'references no script or style sheet of the build';

/**
 * Size, in bytes, above which a file of the build is reported as worth compressing: an image, the
 * CV or any other file that the script budgets leave out.
 */
export const LARGE_FILE_BYTES = 500_000;

/** Bytes per kilobyte: the decimal unit Vite uses in its build report. */
export const BYTES_PER_KILOBYTE = 1000;

/** Files counted in the script budget. */
export const SCRIPT_FILE_PATTERN = /\.(js|css)$/;

/** Images of the build: the warning about a large one also advises a lighter format. */
export const IMAGE_FILE_PATTERN = /\.(png|jpe?g|gif|webp|avif|svg)$/i;

/** Advice written after the size of an image of the build over {@link LARGE_FILE_BYTES}. */
export const LARGE_IMAGE_ADVICE = 'Compress it or convert it to WebP or AVIF.';

/**
 * Advice written after the size of another file of the build over {@link LARGE_FILE_BYTES}, such
 * as a PDF.
 */
export const LARGE_FILE_ADVICE = 'Compress it.';

/** Report written by the `json-summary` coverage reporter of Vitest. */
export const COVERAGE_SUMMARY_FILE = 'coverage/coverage-summary.json';

/** Coverage metrics shown in the job summary, in display order. */
export const COVERAGE_METRICS = ['lines', 'statements', 'branches', 'functions'];

/**
 * HTML pages of the build, one per route: at its root for the default language, and in the folder
 * of the prefix of each other language, such as `en/projects.html`.
 */
export const HTML_FILE_PATTERN = /\.html$/;

/** Separator of the folders in a path of the build and in a route. */
export const PATH_SEPARATOR = '/';

/** Separators of the folders in a path that Node.js lists on Windows. */
export const WINDOWS_PATH_SEPARATOR_PATTERN = /\\/g;

/** Route of the home page. */
export const HOME_PAGE_ROUTE = '/';

/** Page of the build served at {@link HOME_PAGE_ROUTE}. */
export const HOME_PAGE_FILE = 'index.html';

/**
 * Page of the build that Cloudflare Pages serves, with a 404, for any unknown path: the one of the
 * closest folder up the path, such as `en/404.html` for an unknown path under `/en/`.
 */
export const NOT_FOUND_PAGE_FILE = '404.html';

/**
 * A file of the build, other than a page, that a deployed site must serve unchanged.
 * @typedef {object} ServedAsBuiltFile
 * @property {string} name - Name of the file, e.g. `sitemap.xml`.
 * @property {boolean} [isInEveryFolder] - Whether the site serves the copy of the file of each
 * folder of the build, such as `en/`, rather than the one of its root only, which it does when
 * this is left out.
 * @property {string} [mediaType] - Media type that the site must send it with, the `Content-Type`
 * of the response without its parameters. Left out, any media type passes.
 */

/**
 * Files of the build, other than its pages, that a deployed site must serve unchanged: at its
 * root, where search engines look for them, `robots.txt` and the `sitemap.xml` that it declares;
 * and the web app manifest of each language, at the root and in the folder of each other language
 * (`en/manifest.webmanifest`), with the media type that browsers expect of a manifest, as
 * `WEB_MANIFEST_FILE_NAME` and `WEB_MANIFEST_MEDIA_TYPE` of `src/utils/webManifest.ts` name them.
 * The smoke test compares each one with the build.
 * @type {readonly ServedAsBuiltFile[]}
 */
export const SERVED_AS_BUILT_FILES = [
  { name: 'robots.txt' },
  { name: 'sitemap.xml' },
  { name: 'manifest.webmanifest', isInEveryFolder: true, mediaType: 'application/manifest+json' },
];

/** Parameters of the `Content-Type` of a response, after its media type, e.g. `; charset=utf-8`. */
export const MEDIA_TYPE_PARAMETERS_PATTERN = /;.*$/s;

/** Title tag of an HTML page. Its first group captures the title. */
export const TITLE_TAG_PATTERN = /<title>([^<]*)<\/title>/i;

/**
 * Canonical link tag of an HTML page, with its attributes in any order and on any number of
 * lines.
 */
export const CANONICAL_LINK_TAG_PATTERN = /<link\s[^>]*rel="canonical"[^>]*>/i;

/** `href` attribute of a tag. Its first group captures the URL, without the quotes. */
export const HREF_ATTRIBUTE_PATTERN = /\shref="([^"]*)"/i;

/** Comments of an HTML page, whose tags the browser ignores. */
export const HTML_COMMENT_PATTERN = /<!--[\s\S]*?-->/g;

/**
 * Opening tags of the scripts of an HTML page, with their attributes in any order and on any
 * number of lines. A script without attributes, written inline, does not match.
 */
export const SCRIPT_TAG_PATTERN = /<script\s[^>]*>/gi;

/** Link tags of an HTML page, with their attributes in any order and on any number of lines. */
export const LINK_TAG_PATTERN = /<link\s[^>]*>/gi;

/** `src` attribute of a tag. Its first group captures the URL, without the quotes. */
export const SRC_ATTRIBUTE_PATTERN = /\ssrc="([^"]*)"/i;

/** `rel` attribute of a link tag. Its first group captures the relations, without the quotes. */
export const REL_ATTRIBUTE_PATTERN = /\srel="([^"]*)"/i;

/** Separator of the relations listed in a `rel` attribute: any run of spaces. */
export const LINK_RELATION_SEPARATOR_PATTERN = /\s+/;

/**
 * Relations of a link tag whose file the browser loads with the page, before it renders: the
 * modules that Vite preloads and the style sheets.
 */
export const INITIAL_LOAD_LINK_RELATIONS = ['modulepreload', 'stylesheet'];

/** Start of a URL served by another site: a scheme (`https:`, `data:`…) or `//`. */
export const EXTERNAL_URL_PATTERN = /^([a-z][a-z\d+.-]*:|\/\/)/i;

/** Query string and fragment at the end of a URL, which do not change the file it serves. */
export const URL_QUERY_AND_HASH_PATTERN = /[?#].*$/;

/** Start of a URL relative to the root of the site, `/` or `./`. */
export const ROOT_URL_PREFIX_PATTERN = /^\.?\//;

/**
 * Path that no page uses, requested to check the not found page, behind the folder of the page for
 * a not found page in a folder, such as `/en/smoke-test-page-that-does-not-exist`.
 */
export const MISSING_PAGE_ROUTE = '/smoke-test-page-that-does-not-exist';

/** HTTP status of a page served normally. */
export const HTTP_OK = 200;

/** HTTP status of the not found page. */
export const HTTP_NOT_FOUND = 404;

/** HTTP statuses of a redirect, whose `Location` header gives the new address. */
export const REDIRECT_STATUSES = [301, 302, 303, 307, 308];

/**
 * Address of the production site, normalized as `URL` writes it: the site that the smoke test
 * checks when it gets no URL, and that {@link REDIRECTED_SITE_URLS} must redirect to. The app
 * builds its canonical URLs from its own `SITE_URL` (`src/utils/pages.ts`), written without the
 * trailing slash, and `public/robots.txt` declares its sitemap at the same address: the
 * `production address` tests of `scripts/ci/utils/pages.spec.js` fail when one of the three
 * changes alone.
 */
export const SITE_URL = 'https://issoufi.fr/';

/**
 * Other addresses of the production site, without HTTPS and with `www`, which must redirect to
 * {@link SITE_URL} in one hop. The redirects are set in Cloudflare, so the CI checks them on
 * `main` only. `http://www.issoufi.fr/` took two hops, through `https://www.issoufi.fr/`, until
 * the redirect rule of `www` matched HTTP too (issue #230).
 */
export const REDIRECTED_SITE_URLS = [
  'http://issoufi.fr/',
  'http://www.issoufi.fr/',
  'https://www.issoufi.fr/',
];

/**
 * Number of answers that the redirect check reads from an address, one per hop, before it stops
 * following its redirects: enough to tell a target reached in a few hops from a chain that never
 * ends, while a browser follows 20.
 */
export const MAX_REDIRECT_HOPS = 5;

/**
 * File of the build, copied from `public/`, whose redirects Cloudflare Pages serves, such as the
 * short links of the earlier CVs: the smoke test checks each one on the deployed site.
 * @see https://developers.cloudflare.com/pages/configuration/redirects/
 */
export const REDIRECTS_FILE = '_redirects';

/** Status that Cloudflare Pages gives a redirect of {@link REDIRECTS_FILE} whose line has none. */
export const DEFAULT_REDIRECT_STATUS = 302;

/** Mark that starts a comment line of {@link REDIRECTS_FILE}. */
export const REDIRECT_COMMENT_MARK = '#';

/** Spaces between the fields of a line of {@link REDIRECTS_FILE}. */
export const REDIRECT_FIELD_SEPARATOR_PATTERN = /\s+/;

/** Fewest fields of a redirect of {@link REDIRECTS_FILE}: its source and its target. */
export const MIN_REDIRECT_FIELD_COUNT = 2;

/** Most fields of a redirect of {@link REDIRECTS_FILE}: its source, its target and its status. */
export const MAX_REDIRECT_FIELD_COUNT = 3;

/**
 * Marks of a source of {@link REDIRECTS_FILE} that matches many paths, a splat (`/blog/*`) or a
 * placeholder (`/users/:id`), which no single request checks.
 */
export const REDIRECT_PATTERN_MARK_PATTERN = /[*:]/;

/** Number of times the smoke test checks the site before failing, while a deployment spreads. */
export const SMOKE_TEST_ATTEMPTS = 5;

/** Pause between two attempts of the smoke test, in milliseconds. */
export const SMOKE_TEST_RETRY_DELAY_MS = 5000;

/** Time zone whose local time the production deploy of `deploy-production.yml` follows. */
export const DEPLOY_TIME_ZONE = 'Europe/Paris';

/** Workflow of the daily production deploy, which reads its own scheduled runs. */
export const DEPLOY_WORKFLOW_FILE = 'deploy-production.yml';

/**
 * Input of the `workflow_dispatch` trigger of {@link DEPLOY_WORKFLOW_FILE} that makes a run
 * started by hand a scheduled run, as the Cloudflare trigger of the daily deploy
 * (`scripts/deploy-trigger/`) starts it: the schedule check then stops it before 6:00 and once a
 * scheduled run of the day passed, instead of letting it go on.
 */
export const SCHEDULED_INPUT = 'scheduled';

/**
 * Title that {@link DEPLOY_WORKFLOW_FILE} gives, with its `run-name`, a run that its
 * {@link SCHEDULED_INPUT} input makes scheduled: the REST API lists the runs without their inputs,
 * so the schedule check tells these runs from the other runs started by hand by their title.
 */
export const SCHEDULED_RUN_TITLE = 'Scheduled deploy to production';

/**
 * Earliest local time of the daily deploy in {@link DEPLOY_TIME_ZONE}, in minutes after midnight:
 * 6:00. The Cloudflare trigger starts a scheduled run at 6:05 and 6:35 in Paris
 * (`scripts/deploy-trigger/`). The crons of `deploy-production.yml` start one every 30 minutes
 * from 4:07 to 6:37 UTC, which is 6:07 to 8:37 in Paris in summer (UTC+2) and 5:07 to 7:37 in
 * winter (UTC+1): the runs before 6:00 stop, and the first of the others that passes deploys.
 */
export const DEPLOY_START_MINUTES = 360;

/**
 * Number of runs of {@link DEPLOY_WORKFLOW_FILE} that the schedule checks read for each event,
 * newest first: the runs that its crons started, the six of a day at most, and those started by
 * hand, among which the two of a day of the Cloudflare trigger, with the last ones of the days
 * before, whose gap they check.
 */
export const DEPLOY_RUNS_PAGE_SIZE = 20;

/**
 * Longest gap between two scheduled runs of {@link DEPLOY_WORKFLOW_FILE}, in hours, before the
 * schedule check warns that no scheduled run started on a day: a day and the 2 h 32 of the window
 * of the scheduled runs, from the first run of a day, the one of the Cloudflare trigger at 4:05
 * UTC in summer, to the last run of the next, the cron of 6:37 UTC, plus 9 h 28 for the delays
 * of GitHub's scheduler, which started the run of 4:00 UTC at 9:29 UTC on 2026-10-19. A day
 * without any run leaves at least 45 h 28 when the runs keep their time.
 */
export const SCHEDULE_GAP_WARNING_HOURS = 36;

/** Milliseconds per minute, to shift a moment by an offset from UTC and to measure a gap. */
export const MS_PER_MINUTE = 60_000;

/** Length of the date at the start of an ISO 8601 timestamp, `YYYY-MM-DD`. */
export const ISO_DATE_LENGTH = 10;

/**
 * Name of the offset from UTC that `Intl.DateTimeFormat` gives with `timeZoneName: 'longOffset'`:
 * `GMT+02:00`, `GMT-03:30`, and `GMT+00:00` or `GMT` alone for UTC itself, depending on the
 * version of ICU. Its groups capture the sign, the hours and the minutes. An offset with seconds,
 * such as the local mean time of Paris before 1911 (`GMT+00:09:21`), does not match.
 */
export const UTC_OFFSET_NAME_PATTERN = /^GMT(?:([+-])(\d{2}):(\d{2}))?$/;

/** Minutes per hour, to turn an offset from UTC into minutes. */
export const MINUTES_PER_HOUR = 60;

/** Minutes per day: a local time, in minutes after midnight, stays under it. */
export const MINUTES_PER_DAY = 1440;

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

/** Integration branch, deployed to production by `deploy-production.yml`. */
export const DEVELOP_BRANCH = 'develop';

/** Production branch, deployed to issoufi.fr by the CI on each push. */
export const MAIN_BRANCH = 'main';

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

/**
 * Number of runs that the deploy asks the REST API for: the latest only, since the API lists the
 * runs of a workflow newest first.
 */
export const LATEST_RUN_PAGE_SIZE = 1;

/** Repository named as `owner/name`, the format of the `GITHUB_REPOSITORY` variable. */
export const REPOSITORY_PATTERN = /^[\w.-]+\/[\w.-]+$/;

/** Full SHA-1 of a git commit: 40 hexadecimal digits. */
export const COMMIT_SHA_PATTERN = /^[0-9a-f]{40}$/;

/** Number of digits of a commit SHA shown in the job summary and the notices, as git does. */
export const SHORT_SHA_LENGTH = 7;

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
 * Workflow that keeps the release pull request open and publishes the release once it is merged,
 * which the daily release starts by hand after merging it.
 */
export const RELEASE_WORKFLOW_FILE = 'release.yml';

/** Label that release-please gives its release pull request until the release is published. */
export const RELEASE_PENDING_LABEL = 'autorelease: pending';

/**
 * Start of the branch of the release pull request that release-please keeps open against
 * {@link DEVELOP_BRANCH}, such as `release-please--branches--develop--components--issoufi-v3`.
 */
export const RELEASE_BRANCH_PREFIX = 'release-please--branches--develop--';

/**
 * Merge method of the release pull request: a merge commit, like every pull request merged into
 * {@link DEVELOP_BRANCH}.
 */
export const RELEASE_MERGE_METHOD = 'merge';

/**
 * Number of open pull requests into {@link DEVELOP_BRANCH} that the daily release reads to find
 * the release pull request: the most the REST API gives in one page.
 */
export const OPEN_PULL_REQUESTS_PAGE_SIZE = 100;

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

/**
 * Number of times the daily release tries to merge the release pull request: release-please
 * rewrites its branch on each push to develop, which cancels the CI of the old head or makes
 * GitHub refuse its merge (409, _Head branch was modified_), as on 2026-10-19. The next attempt
 * starts again from the new head. Each attempt waits up to 26 minutes, which the timeout of the
 * release job of `deploy-production.yml` covers.
 */
export const RELEASE_MERGE_ATTEMPTS = 2;

/**
 * Number of times the daily release looks for the run of the CI that the pull request event
 * started on the head of the release pull request, every
 * {@link PULL_REQUEST_RUN_LOOKUP_DELAY_MS}: GitHub creates it a few seconds after release-please
 * pushed.
 */
export const PULL_REQUEST_RUN_LOOKUP_ATTEMPTS = 6;

/** Pause between two lookups of the run of the CI of the release pull request, in milliseconds. */
export const PULL_REQUEST_RUN_LOOKUP_DELAY_MS = 10_000;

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

/**
 * Format of `git log` read by the deploy report: the full SHA and the subject of each commit,
 * separated by a tab. A line is split at its first tab, so a subject keeps any tab it holds.
 */
export const COMMIT_LOG_FORMAT = '%H%x09%s';

/** Separator of the SHA and the subject in each line of {@link COMMIT_LOG_FORMAT}. */
export const COMMIT_LOG_SEPARATOR = '\t';

/**
 * Number of times the deploy report looks for the CI run that the push to main started, which
 * GitHub creates a few seconds after the push.
 */
export const MAIN_CI_RUN_LOOKUP_ATTEMPTS = 6;

/** Pause between two lookups of the CI run of main, in milliseconds. */
export const MAIN_CI_RUN_LOOKUP_DELAY_MS = 5000;

/**
 * Line break of any platform, which a step output of GitHub Actions cannot hold, and before which
 * the summary of the screenshot comparison cuts the error of a screen, and on which
 * {@link REDIRECTS_FILE} splits its lines.
 */
export const LINE_BREAK_PATTERN = /[\r\n]/;

/**
 * Levels of the annotations that the scripts write to the log of GitHub Actions with a workflow
 * command, such as `::warning::<message>`. Each one has its own icon and color in GitHub.
 */
export const ANNOTATION_LEVELS = /** @type {const} */ (['error', 'warning', 'notice']);

/**
 * Name of a property of an annotation, written as is: a word, like the names that GitHub reads
 * (`file`, `line`, `endLine`, `col`, `endColumn`, `title`).
 */
export const ANNOTATION_PROPERTY_NAME_PATTERN = /^[a-z]+$/i;

/**
 * Characters that GitHub Actions reads as part of a workflow command, and the percent-encoding
 * that writes each one as text, which GitHub decodes when it shows the annotation: a line break
 * would end the command, `%` would start an encoding, and `:` or `,` would end a property, such
 * as the `file` of an annotation. Each character of {@link WORKFLOW_DATA_ESCAPE_PATTERN} and
 * {@link WORKFLOW_PROPERTY_ESCAPE_PATTERN} needs its encoding here, which a test checks.
 */
export const WORKFLOW_COMMAND_ESCAPES = {
  '%': '%25',
  '\r': '%0D',
  '\n': '%0A',
  ':': '%3A',
  ',': '%2C',
};

/** Characters to escape in the message of a workflow command: `%` and the line breaks. */
export const WORKFLOW_DATA_ESCAPE_PATTERN = /[%\r\n]/g;

/**
 * Characters to escape in a property of a workflow command: those of the message, plus `:` and
 * `,`, which end the properties.
 */
export const WORKFLOW_PROPERTY_ESCAPE_PATTERN = /[%\r\n:,]/g;

/** Slash at the end of a URL path, removed before another segment is added. */
export const TRAILING_SLASH_PATTERN = /\/$/;

/**
 * Git reference whose merge base with `HEAD` the screenshot comparison (`pnpm test:visual`) takes
 * as the base of the change, unless `--base` names another: the branch that pull requests target.
 */
export const DEFAULT_VISUAL_BASE_REF = 'origin/develop';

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

/** Folder of the workflows and of the actions of the repository, relative to the project root. */
export const GITHUB_DIR = '.github';

/** File of YAML, as the workflows and the `action.yml` of an action are. */
export const YAML_FILE_PATTERN = /\.ya?ml$/;

/** Line break of a text file, a Windows one counting as one break, so that lines are numbered. */
export const TEXT_LINE_BREAK_PATTERN = /\r?\n/;

/** First character of a line that is not a space, whose index is the indentation of the line. */
export const NON_BLANK_CHARACTER_PATTERN = /\S/;

/**
 * Line of a key of a YAML block mapping: its `prefix` (the indentation and the `- ` of a sequence
 * item), its `key`, and its `value` on the same line, if any. A key in quotes or in a flow mapping
 * (`{ uses: … }`) does not match.
 */
export const YAML_KEY_LINE_PATTERN =
  /^(?<prefix>\s*(?:-\s+)*)(?<key>[\w-]+)\s*:(?:\s+(?<value>.*))?$/;

/** Comment at the end of a YAML value, from a `#` that starts the value or follows a space. */
export const YAML_COMMENT_PATTERN = /(?:^|\s)#.*$/;

/**
 * Indicator of a YAML block scalar, `|` or `>`, with its optional chomping and indentation
 * indicators: the value goes on in the lines indented further than its key.
 */
export const YAML_BLOCK_SCALAR_PATTERN = /^[|>][-+1-9]{0,2}$/;

/** YAML scalar in single or double quotes, the text between them in its second group. */
export const YAML_QUOTED_SCALAR_PATTERN = /^(['"])(.*)\1$/;

/** Key of a step that runs an action, or of a job that calls a reusable workflow. */
export const USES_KEY = 'uses';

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

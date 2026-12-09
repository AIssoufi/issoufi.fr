// @ts-check
// Schedule of the daily production deploy, which its schedule checks and the Cloudflare trigger
// follow.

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

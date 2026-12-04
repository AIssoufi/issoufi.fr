// @ts-check
import { DEPLOY_START_MINUTES, DEPLOY_TIME_ZONE } from '../constants/schedule.mjs';
import { MANUAL_EVENT, RUN_SUCCESS_CONCLUSION } from '../constants/workflow-runs.mjs';
import { formatLocalTime, getLocalTime } from './local-time.mjs';
import { getEarlierRuns, getRunMoment, isScheduledRun } from './scheduled-runs.mjs';

/** @typedef {import('./scheduled-runs.mjs').ScheduledRunsParams} ScheduledRunsParams */

/**
 * Whether a run of the deploy workflow goes on, and why, from {@link getScheduleVerdict}.
 * @typedef {object} ScheduleVerdict
 * @property {boolean} isDue - Whether the run goes on to the release and the deploy.
 * @property {string} message - Why, for the log, or for a notice when the run stops.
 */

/**
 * Tells whether a run of `deploy-production.yml` is the deploy of the day. The Cloudflare trigger
 * starts a scheduled run twice in the morning, and the crons of the workflow one every 30 minutes,
 * so that a run that GitHub delays or skips is caught by another one: a scheduled run goes on from
 * {@link DEPLOY_START_MINUTES} in {@link DEPLOY_TIME_ZONE}, until one of them passes, and the later
 * ones of the day stop. A failed run lets the next one try again, such as one that found the
 * commit to deploy untested (`check-develop-ci.mjs`). A run started by hand always goes on, unless
 * its `scheduled` input (`SCHEDULED_INPUT`) makes it a scheduled run.
 * @param {ScheduledRunsParams} [params]
 * @returns {ScheduleVerdict} Whether the run goes on and why. It stops for an unknown event, an
 * unknown offset of the time zone, a time before 6:00, and a scheduled run of the day, since 6:00,
 * that passed.
 * @example
 * getScheduleVerdict({ eventName: 'schedule', runs: [], date: new Date('2026-12-01T04:07:00Z') });
 * // { isDue: false, message: 'Skipped: it is 05:07 in Europe/Paris, before the deploy of 06:00.' }
 */
export const getScheduleVerdict = ({
  eventName,
  hasScheduledInput,
  runId,
  runs = [],
  date,
} = {}) => {
  const isRunByHand = eventName === MANUAL_EVENT && hasScheduledInput !== true;
  if (isRunByHand) {
    return { isDue: true, message: 'Started by hand: no schedule to check.' };
  }
  if (!isScheduledRun({ eventName, hasScheduledInput })) {
    return {
      isDue: false,
      message: `Skipped: a run started by ${eventName || 'an unknown event'} does not deploy.`,
    };
  }

  const moment = getRunMoment({ runId, runs, date });
  const localTime = getLocalTime({ date: moment });
  if (!localTime) {
    return {
      isDue: false,
      message: `Skipped: the offset of ${DEPLOY_TIME_ZONE} from UTC is unknown at this date.`,
    };
  }

  const time = formatLocalTime(localTime.minutes);
  const startTime = formatLocalTime(DEPLOY_START_MINUTES);
  if (localTime.minutes < DEPLOY_START_MINUTES) {
    return {
      isDue: false,
      message: `Skipped: it is ${time} in ${DEPLOY_TIME_ZONE}, before the deploy of ${startTime}.`,
    };
  }

  const runsOfTheDay = getEarlierRuns({ runId, runs, moment }).flatMap(run => {
    const runTime = getLocalTime({ date: run.createdAt });
    const isDeployRunOfTheDay =
      runTime?.day === localTime.day && runTime.minutes >= DEPLOY_START_MINUTES;
    return isDeployRunOfTheDay ? [{ run, time: formatLocalTime(runTime.minutes) }] : [];
  });

  const passed = runsOfTheDay.find(({ run }) => run.conclusion === RUN_SUCCESS_CONCLUSION);
  if (passed) {
    return {
      isDue: false,
      message: `Skipped: the scheduled run of ${passed.time} already went through today: ${passed.run.url}`,
    };
  }

  const [failed] = runsOfTheDay;
  if (failed) {
    return {
      isDue: true,
      message: `It is ${time} in ${DEPLOY_TIME_ZONE}, and the scheduled run of ${failed.time} did not pass (${failed.run.conclusion ?? failed.run.status}): this one tries again. ${failed.run.url}`,
    };
  }

  return {
    isDue: true,
    message: `It is ${time} in ${DEPLOY_TIME_ZONE}: the first scheduled run of the day deploys.`,
  };
};

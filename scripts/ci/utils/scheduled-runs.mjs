// @ts-check
import { DEPLOY_WORKFLOW_FILE, SCHEDULED_RUN_TITLE } from '../constants/schedule.mjs';
import { MANUAL_EVENT, SCHEDULE_EVENT } from '../constants/workflow-runs.mjs';
import { fetchWorkflowRuns } from './run-requests.mjs';

/** @typedef {import('./run-reading.mjs').WorkflowRun} WorkflowRun */

/**
 * Parameters of {@link mergeScheduledRuns}.
 * @typedef {object} MergeScheduledRunsParams
 * @property {WorkflowRun[]} [cronRuns] - Runs that the crons of the workflow started. None by
 * default.
 * @property {WorkflowRun[]} [manualRuns] - Runs started by hand, those of the Cloudflare trigger
 * among them. None by default.
 */

/**
 * Lists the scheduled runs of the deploy workflow: those that its crons started, and those
 * started by hand with its `scheduled` input (`SCHEDULED_INPUT`), as the Cloudflare trigger
 * starts them, which their title, {@link SCHEDULED_RUN_TITLE}, tells from the other runs started
 * by hand.
 * @param {MergeScheduledRunsParams} [params]
 * @returns {WorkflowRun[]} The scheduled runs, newest first.
 * @example
 * mergeScheduledRuns({ cronRuns: [cronRun], manualRuns: [triggerRun, runByHand] });
 * // [triggerRun, cronRun], when the trigger started its run after the cron
 */
export const mergeScheduledRuns = ({ cronRuns = [], manualRuns = [] } = {}) =>
  [...cronRuns, ...manualRuns.filter(run => run.title === SCHEDULED_RUN_TITLE)].sort(
    (first, second) => second.createdAt.getTime() - first.createdAt.getTime(),
  );

/**
 * Parameters of {@link fetchScheduledRuns}: the number of runs to read for each event, and the
 * API and token, which {@link fetchWorkflowRuns} reads from the variables of GitHub Actions by
 * default.
 * @typedef {Omit<import('./run-requests.mjs').FetchWorkflowRunsParams, 'workflow' | 'event'>}
 *   FetchScheduledRunsParams
 */

/**
 * Asks the REST API of GitHub for the latest scheduled runs of the deploy workflow: the runs of
 * its crons, and the runs started by hand, of which {@link mergeScheduledRuns} keeps those of the
 * Cloudflare trigger.
 * @param {FetchScheduledRunsParams} params
 * @returns {Promise<WorkflowRun[]>} The scheduled runs, newest first.
 * @throws {Error} When the repository is invalid, or when the API answers with an error status.
 * @example
 * await fetchScheduledRuns({ perPage: 20 });
 */
export const fetchScheduledRuns = async ({ perPage, ...api }) => {
  const [cronRuns, manualRuns] = await Promise.all(
    [SCHEDULE_EVENT, MANUAL_EVENT].map(event =>
      fetchWorkflowRuns({ ...api, workflow: DEPLOY_WORKFLOW_FILE, event, perPage }),
    ),
  );
  return mergeScheduledRuns({ cronRuns, manualRuns });
};

/**
 * Parameters of the helpers that place a run among the scheduled runs of the deploy workflow.
 * @typedef {object} ScheduledRunsParams
 * @property {string} [eventName] - Event that started this run, the `GITHUB_EVENT_NAME` variable.
 * @property {boolean} [hasScheduledInput] - Whether this run, started by hand, has its
 * `scheduled` input (`SCHEDULED_INPUT`) set, as the Cloudflare trigger sets it, which makes it a
 * scheduled run. False by default.
 * @property {number} [runId] - Identifier of this run, the `GITHUB_RUN_ID` variable, to find it
 * among `runs`.
 * @property {WorkflowRun[]} [runs] - Latest scheduled runs of the workflow, newest first, from
 * {@link fetchScheduledRuns}, this one included when it is scheduled. None by default.
 * @property {Date} [date] - Moment of this run. Defaults to its creation date among `runs`, which
 * is when its cron fired or its trigger started it, or else to now.
 */

/**
 * Tells whether this run is a scheduled run: one that a cron of the workflow started, or one
 * started by hand with its `scheduled` input (`SCHEDULED_INPUT`), as the Cloudflare trigger
 * starts it.
 * @param {ScheduledRunsParams} [params]
 * @returns {boolean} False for a run started by hand without the input, and for any other event.
 */
export const isScheduledRun = ({ eventName, hasScheduledInput } = {}) => {
  const isScheduledDispatch = eventName === MANUAL_EVENT && hasScheduledInput === true;
  return eventName === SCHEDULE_EVENT || isScheduledDispatch;
};

/**
 * Tells when a run started, for the comparisons with the other scheduled runs.
 * @param {ScheduledRunsParams} [params]
 * @returns {Date} The given date, or the creation date of the run among `runs`, or now.
 */
export const getRunMoment = ({ runId, runs = [], date } = {}) =>
  date ?? runs.find(run => run.id === runId)?.createdAt ?? new Date();

/**
 * Lists the scheduled runs that GitHub created before this one, newest first.
 * @param {ScheduledRunsParams & { moment: Date }} params
 * @returns {WorkflowRun[]} The runs other than this one created before `moment`.
 */
export const getEarlierRuns = ({ runId, runs = [], moment }) =>
  runs.filter(run => run.id !== runId && run.createdAt.getTime() < moment.getTime());

// @ts-check
// Tells deploy-production.yml whether the commit of develop it would deploy is tested: the last
// run of ci.yml on develop for that exact commit must have succeeded, whether a push started it
// or the daily release (merge-release-pr.mjs), whose merge starts no push run. While GitHub lists
// no run for the commit, which it may do minutes after a merge, the runs are listed again every
// 30 seconds, for up to 5 minutes (DEVELOP_RUN_LOOKUP_ATTEMPTS). A run still going is waited for,
// up to 20 minutes (RUN_WAIT_ATTEMPTS). Writes the commit to the `sha` step output when it
// passed. Otherwise it writes why, as a notice, or as a warning when someone has to act, and
// fails: the deploy run then does not count as the deploy of the day (getScheduleVerdict), so
// that a later scheduled run tries again.
// Usage: DEPLOY_SHA=<full SHA> GITHUB_REPOSITORY=<owner/name> GITHUB_TOKEN=<token> \
//   node scripts/ci/check-develop-ci.mjs
import { DEVELOP_BRANCH } from './constants/git.mjs';
import {
  DEVELOP_RUN_LOOKUP_ATTEMPTS,
  DEVELOP_RUN_LOOKUP_DELAY_MS,
} from './constants/workflow-runs.mjs';
import { writeAnnotation } from './utils/annotations.mjs';
import { isCommitSha } from './utils/commit-sha.mjs';
import { getErrorMessage } from './utils/errors.mjs';
import { getCiVerdict } from './utils/run-outcome.mjs';
import { waitForLatestRunToFinish } from './utils/run-waiting.mjs';
import { setStepOutput } from './utils/step-output.mjs';

const sha = process.env.DEPLOY_SHA;

if (!isCommitSha(sha)) {
  writeAnnotation({
    level: 'error',
    message: `Invalid commit "${sha ?? ''}": DEPLOY_SHA must be a full commit SHA`,
  });
  process.exit(1);
}

try {
  const run = await waitForLatestRunToFinish({
    branch: DEVELOP_BRANCH,
    event: null,
    sha,
    runLookup: { attempts: DEVELOP_RUN_LOOKUP_ATTEMPTS, delayMs: DEVELOP_RUN_LOOKUP_DELAY_MS },
  });
  const { isTested, level, message } = getCiVerdict({ run, sha, branch: DEVELOP_BRANCH });

  if (isTested) {
    console.log(message);
    setStepOutput({ name: 'sha', value: sha });
  } else {
    writeAnnotation({ level, message });
    process.exitCode = 1;
  }
} catch (error) {
  writeAnnotation({ level: 'error', message: getErrorMessage(error) });
  process.exitCode = 1;
}

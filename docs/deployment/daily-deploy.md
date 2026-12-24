# Daily release and deploy

Every morning between 6:00 and 7:00, Paris time, a Cloudflare Worker starts a workflow that:

1. releases the version of the day (see [Releases](../releases.md));
2. merges the tested `develop` into `main`, whose CI deploys production.

- The Worker, the deploy trigger of `scripts/deploy-trigger/`, starts the workflow on `develop` at 6:05 and 6:35 in Paris, in summer as in winter. Its Cron Triggers fire in UTC, at 4:05, 4:35, 5:05 and 5:35, and it starts a run only between 6:00 and 7:00 in Paris. Why a Worker: [decision 0016](../decisions/0016-cloudflare-worker-deploy-trigger.md).
- GitHub's own schedule stays as a fallback: a run every 30 minutes from 6:07, until 8:37 in summer and 7:37 in winter. GitHub delays these runs by hours, or drops them, so they deploy only when the Worker could not.
- The runs of the Worker show as _Scheduled deploy to production_ in the Actions tab. With those of GitHub's schedule, they are the scheduled runs: from 6:00, the first one that passes deploys, and the later ones of the day stop at once.
- A run looks for the CI of the commit of `develop` to deploy for up to 5 minutes: GitHub may list a run minutes after a merge, so the runs are listed again every 30 seconds while there is none. It then waits up to 20 minutes for a CI still running. When `develop` has not passed its CI, the run fails, so that a later one tries again: a red run or badge may mean a deploy put off, whose notice or warning says why.
- _Actions → Deploy to production → Run workflow_ releases and deploys at once; its `dry_run` option shows what it would do, without merging or pushing, and its `scheduled` option runs it as the Worker does.
- A warning says when someone has to act, such as after a day without any scheduled run.
- _The Cloudflare trigger has not started…_, a warning of the CI of `develop` and of the deploy, means that the Worker started no run for 36 hours while GitHub's schedule still does, hours late: its token expired or the Worker is gone. Read its logs, then store a new token or deploy it again ([_Deploy trigger_](owner-setup.md)).
- The deploy fetches `develop` again after the release: `actions/checkout` sets `origin/develop` back to the commit that started the run, which lacks the release merge.
- [`release.yml`](../../.github/workflows/release.yml) runs release-please on each push to `develop`, and again after the daily release merged the release pull request. The GraphQL API of GitHub sometimes fails one of its queries, which passes moments later: a failed call waits 30 seconds, then runs once more, and the job fails only when both fail.
- A change merged into `develop` is online the next morning.
- A monthly run rebuilds production, so that the years of experience written in the pages stay right.

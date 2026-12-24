# Deployment

## Environments

The site is static, hosted on Cloudflare Pages.

| Source       | Deployed to                                   |
| ------------ | --------------------------------------------- |
| `main`       | production, [issoufi.fr](https://issoufi.fr/) |
| `develop`    | a preview, `develop.issoufi-fr.pages.dev`     |
| Pull request | a preview, `<branch>.issoufi-fr.pages.dev`    |

Only a tested build goes online, and a smoke test then checks the deployed site.

## Short links

`public/_redirects` holds the redirects that Cloudflare Pages serves, in 302 so that a target can change: the earlier CVs, which recruiters may still hold, link to `issoufi.fr/code`, the repository, and `issoufi.fr/method`, the [AI workflow](ai-workflow/README.md). The CVs of today no longer print them, to fit on one page. Cloudflare Pages compares the whole path, so each short link has a second rule for its form with a trailing slash, `/code/` and `/method/`, with the same target. A short link has no language prefix, and its spec checks that no page nor file of the site uses its path. The smoke test requests each one on the deployed site and expects its target in one hop; a redirect whose source holds a splat (`*`) or a placeholder (`:name`) gets no check.

## Continuous integration

On every pull request, and on every push to `develop` and `main`, GitHub Actions runs:

1. formatting, lint and type-check, and a lint of the workflows;
2. the unit tests with coverage;
3. the build, its size, and the browser tests over three parallel jobs in Chromium, and three more that run those of phones in WebKit;
4. on pull requests, a check of the commit messages and of new dependencies, and a comparison of the screenshots of every page with the base branch, which only informs;
5. the deployment and its smoke test, which also checks the [short links](#short-links), and on `main` a check that `http://issoufi.fr/`, `http://www.issoufi.fr/` and `https://www.issoufi.fr/` redirect to `https://issoufi.fr/` in one hop.

The title of a pull request has a workflow of its own, [`pull-request-title.yml`](../.github/workflows/pull-request-title.yml), which lints it on each push and on each edit of the pull request: an edit starts no other check.

## Live check

[`live-check.yml`](../.github/workflows/live-check.yml) runs the smoke test and the redirect check against `https://issoufi.fr/` every hour, and by hand from _Actions → Live check → Run workflow_, so that an outage of the host or of the domain shows on a day without a deployment. It needs no secret and only reads the repository.

- It builds the head of `main`, not `develop` where a cron runs, whose changes are only online the next morning.
- It checks production only once the CI of that commit has passed, since that CI deploys it about 8 minutes after the push: comparing production with a build not online yet would fail. Until then the run stays green with a warning and checks nothing, so a red CI of `main` turns the check off until the next commit.
- On 1 January it does not compare the web manifests: they state the years of experience, which change at midnight UTC, hours before a deployment brings them online.
- A check that fails runs again a minute later, and the run turns red only when it fails again. A green run may show the error annotations of a failed first attempt.
- A red run reaches one person: GitHub sends the notifications of a scheduled workflow to the [user who last changed its cron](https://docs.github.com/en/actions/concepts/workflows-and-actions/notifications-for-workflow-runs), who gets them under the _Actions_ settings of their own [notifications](https://github.com/settings/notifications). So the site owner must keep them on, and whoever changes the cron, or turns the workflow back on, receives them from then on. Each failed run sends one, so an outage brings one an hour. A run started by hand notifies the user who started it.
- GitHub may start a cron late or drop it ([decision 0016](decisions/0016-cloudflare-worker-deploy-trigger.md)), and turns the crons of a public repository off after 60 days without any activity: the check then stops without a word, until someone turns it back on in the Actions tab.

## Daily release and deploy

Every morning between 6:00 and 7:00, Paris time, a Cloudflare Worker starts a workflow that:

1. releases the version of the day (see [Releases](releases.md));
2. merges the tested `develop` into `main`, whose CI deploys production.

- The Worker, the deploy trigger of `scripts/deploy-trigger/`, starts the workflow on `develop` at 6:05 and 6:35 in Paris, in summer as in winter. Its Cron Triggers fire in UTC, at 4:05, 4:35, 5:05 and 5:35, and it starts a run only between 6:00 and 7:00 in Paris. Why a Worker: [decision 0016](decisions/0016-cloudflare-worker-deploy-trigger.md).
- GitHub's own schedule stays as a fallback: a run every 30 minutes from 6:07, until 8:37 in summer and 7:37 in winter. GitHub delays these runs by hours, or drops them, so they deploy only when the Worker could not.
- The runs of the Worker show as _Scheduled deploy to production_ in the Actions tab. With those of GitHub's schedule, they are the scheduled runs: from 6:00, the first one that passes deploys, and the later ones of the day stop at once.
- A run looks for the CI of the commit of `develop` to deploy for up to 5 minutes: GitHub may list a run minutes after a merge, so the runs are listed again every 30 seconds while there is none. It then waits up to 20 minutes for a CI still running. When `develop` has not passed its CI, the run fails, so that a later one tries again: a red run or badge may mean a deploy put off, whose notice or warning says why.
- _Actions → Deploy to production → Run workflow_ releases and deploys at once; its `dry_run` option shows what it would do, without merging or pushing, and its `scheduled` option runs it as the Worker does.
- A warning says when someone has to act, such as after a day without any scheduled run.
- _The Cloudflare trigger has not started…_, a warning of the CI of `develop` and of the deploy, means that the Worker started no run for 36 hours while GitHub's schedule still does, hours late: its token expired or the Worker is gone. Read its logs, then store a new token or deploy it again (_Deploy trigger_, below).
- The deploy fetches `develop` again after the release: `actions/checkout` sets `origin/develop` back to the commit that started the run, which lacks the release merge.
- [`release.yml`](../.github/workflows/release.yml) runs release-please on each push to `develop`, and again after the daily release merged the release pull request. The GraphQL API of GitHub sometimes fails one of its queries, which passes moments later: a failed call waits 30 seconds, then runs once more, and the job fails only when both fail.
- A change merged into `develop` is online the next morning.
- A monthly run rebuilds production, so that the years of experience written in the pages stay right.

## HTTP headers

- Every file gets security headers: a Content Security Policy, HSTS, a Permissions-Policy, frame protection, `X-Content-Type-Options` and a Referrer-Policy.
- Cloudflare sends these last two by default. The site states them with the same values, so that `pnpm preview` and the browser tests run under them, and a change of those defaults changes nothing here.
- The Content Security Policy allows the files of the site only, and no inline script.
- HSTS asks a browser to open `issoufi.fr` over HTTPS only, for a year after each response that sends it. It covers this host alone. Its subdomains (`includeSubDomains`) and the preload list of the browsers wait for a decision of the site owner ([#402](https://github.com/AIssoufi/issoufi.fr/issues/402)): the mail names that OVH serves under the domain (`mail`, `smtp`, `imap`, `pop3`, `autoconfig` and `autodiscover`) have no certificate for their name, so a browser that applied HSTS to them would refuse to open them.
- To undo HSTS, the site sends `max-age=0`: a browser forgets the rule at its next visit over HTTPS, and one that does not come back keeps it until its year ends.
- The files whose name holds a hash of their content are cached for a year; the others are revalidated.

## Dependencies

- Dependabot opens weekly update pull requests against `develop`.
- pnpm installs no version published less than 7 days ago.
- The deploy runs the wrangler of the lockfile, the one `pnpm exec wrangler` runs locally.
- The workflows reference each action of a third party by the SHA of its commit, its version in a comment, which Dependabot updates, since the owner of a tag can move it. The actions of GitHub keep their major tag.
- The `workflows` job of the CI keeps it so: [`check-action-pins.mjs`](../scripts/ci/check-action-pins.mjs) reads each `uses:` key of the YAML files of `.github/`, and fails with an annotation on the line of one that is neither an action of GitHub (`actions/*`), nor an action of the repository (`./`), nor pinned by a 40-character SHA, or by its digest for a Docker image. It reads the keys written one per line, as Prettier and Dependabot write them, not those in quotes or in a flow mapping (`- { uses: … }`).
- The same check reads the Docker image of the container of each job (`jobs.<job>.container`) and of each of its services (`jobs.<job>.services.<service>`), written as the value of that key or under its `image:` key, and fails on the line of one that does not end with its SHA-256 digest (`<image>:<tag>@sha256:<digest>`), with an annotation that names its job and its service, since the owner of a tag can change what it holds. A container or a service that names no image on the line of its key, nor on the line of its `image:` key, fails too, since the check cannot read it. Like the `uses:` keys, it reads the keys written in block style, not those of a flow mapping (`services: { … }`).
- The image of Playwright in which the WebKit shards of the CI run is pinned by its digest after its tag, which names the version of `@playwright/test`. Dependabot does not read it, and `check-action-pins.mjs` only requires its digest: a pull request that updates Playwright changes both ([In WebKit](testing.md#in-webkit)), or `check-playwright-image.mjs` fails the `workflows` job on a tag of another version than the lockfile.

## Setup by the site owner

Done in the repository settings, never by a workflow or an agent:

- **Deploy key** with write access, its private key in the `DEPLOY_KEY` secret: the daily workflow pushes to `main` with it.
  To replace it, create an ed25519 key pair, add its public key with write access, store its private key in `DEPLOY_KEY`, then delete the old key.
- **Rulesets** on `main` and `develop`: pull requests with passing checks only. The deploy key may bypass the one of `main`.
- **Redirects**, in the Cloudflare zone of `issoufi.fr`: a redirect rule sends `http*://www.*` to `https://issoufi.fr/` in 301, with its path and query, so that a request over HTTP reaches it in one hop, without going through _Always Use HTTPS_ first; that setting sends `http://issoufi.fr/` to HTTPS.
- **Cloudflare secrets**: `CLOUDFLARE_API_TOKEN`, a token with the _Account → Cloudflare Pages → Edit_ permission, and `CLOUDFLARE_ACCOUNT_ID`. The automatic builds of Cloudflare stay paused: the CI deploys the site.
- **Deploy trigger**, the Cloudflare Worker `issoufi-fr-deploy-trigger`, deployed from `scripts/deploy-trigger/` by the site owner, never by the CI:
  1. Create a fine-grained personal access token limited to this repository, with the _Actions: Read and write_ permission alone, besides the _Metadata: Read_ that GitHub adds, and an expiry date.
  2. Deploy the Worker: `pnpm exec wrangler deploy --config scripts/deploy-trigger/wrangler.jsonc`.
  3. Store the token as its `GITHUB_DISPATCH_TOKEN` secret, which stays in Cloudflare, never in the repository: `pnpm exec wrangler secret put GITHUB_DISPATCH_TOKEN --config scripts/deploy-trigger/wrangler.jsonc`.
  4. Store a new token before this one expires. Without a valid token, each run of the Worker fails, with the answer of GitHub in its logs (_Workers & Pages → issoufi-fr-deploy-trigger → Logs_), and only GitHub's schedule deploys, late.

  To try it: `pnpm exec wrangler dev --test-scheduled --config scripts/deploy-trigger/wrangler.jsonc`, with the token in `scripts/deploy-trigger/.dev.vars`, then open `http://localhost:8787/__scheduled`. Outside 6:00 to 7:00 in Paris, it only logs why it starts nothing.

- **Release GitHub App**, optional: the `RELEASE_APP_CLIENT_ID` variable and the `RELEASE_APP_PRIVATE_KEY` secret. The runs of the release pull request then start without approval ([steps in #268](https://github.com/AIssoufi/issoufi.fr/pull/268)). Without the App, GitHub holds them, and the daily release approves those of the workflows that run on pull requests: `ci.yml` and `pull-request-title.yml`.

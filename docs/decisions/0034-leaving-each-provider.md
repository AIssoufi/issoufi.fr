# 0034. Keep the providers, and record how to leave each one

- Date: 2026-12-24
- Status: Accepted

## Context

The site is a folder of static files. In the browser it calls no provider, and `src/` holds no provider SDK. Two providers, Cloudflare and GitHub, build it, start its deploy and serve it, and nothing said what depends on each of their services:

- **Cloudflare Pages** serves the pages ([0009](0009-cloudflare-pages.md)), behind the Cloudflare zone that holds the DNS of the domain.
- **A Cloudflare Worker** starts the daily deploy ([0016](0016-cloudflare-worker-deploy-trigger.md)).
- **GitHub Actions** checks, builds, releases and deploys ([0014](0014-daily-deploy.md), [0012](0012-release-please.md)).

The mail of the domain, at OVH, is no part of the site.

## Decision

In the pull request of [#728](https://github.com/AIssoufi/issoufi.fr/issues/728), the three services stay, and this record says how to leave each one. The facts about other providers come from their documentation, read on 2026-12-24: read it again before a change. A change of provider writes its own ADR, which supersedes its section here.

### The host: Cloudflare Pages and its zone

What depends on it, and what another host makes of it:

- **Read as they are by Netlify, not by Vercel**: `public/_redirects`, and `_headers`, which the build writes from `vite/constants/headers.ts` with `vite/utils/headers.ts`. Only its rule for `issoufi-fr.pages.dev`, a full address, is not in the format that Netlify documents.
- **Kept**: `smoke-test.mjs` and `check-redirects.mjs` of `scripts/ci/`, which only read the site over HTTP, and the browser tests `redirects`, `error-pages`, `security-headers` and `font-cache`, which change only where the new host differs.
- **To rewrite**: `vite/preview/`, the preview that [imitates the host](../testing/preview-server.md): its paths, its not found pages and its default headers.
- **To replace**: the `credentials` and `deploy` jobs of `ci.yml` with their two secrets, and `wrangler` in `package.json`.
- **To set again if the zone moves too**: the DNS, and the redirects of `www` and of HTTP ([setup](../deployment/owner-setup.md)).

Two replacements:

- **Netlify** reads [`_headers`](https://docs.netlify.com/manage/routing/headers/) and [`_redirects`](https://docs.netlify.com/manage/routing/redirects/overview/), and its [command line](https://cli.netlify.com/commands/deploy/) uploads a folder already built. What it lacks:
  - Its free plan gives [300 credits a month](https://docs.netlify.com/manage/accounts-and-billing/billing/billing-for-credit-based-plans/credit-based-pricing-plans/) and takes [15 per production deploy](https://docs.netlify.com/manage/accounts-and-billing/billing/billing-for-credit-based-plans/how-credits-work/), so 20 deploys, before any traffic. The site had 23 in 30 days. Without credits, visitors get a "Site not available" page.
  - It documents the `404.html` of the root alone: the English one needs a [rule of its own](https://docs.netlify.com/manage/routing/redirects/redirect-options/), `/en/* /en/404.html 404`.
  - It serves a file such as `legal.html` at `/legal/`, where Cloudflare Pages serves it at `/legal`. `/` and `/en/` do not change.
- **Vercel** uploads a build made elsewhere ([`vercel deploy --prebuilt`](https://vercel.com/docs/cli/deploy)), and `cleanUrls` and `trailingSlash` choose the form of the paths. What it lacks:
  - It reads neither file: the build would write the headers and the redirects into [`vercel.json`](https://vercel.com/docs/project-configuration/vercel-json).
  - It documents a [`404.html`](https://vercel.com/kb/guide/custom-404-page) at the root only, none per folder.
  - Past a limit of its free plan, it [can pause the site](https://vercel.com/docs/limits/fair-use-guidelines). Whether its terms accept this site on that plan was not checked.

GitHub Pages is no replacement ([0009](0009-cloudflare-pages.md)).

Steps:

1. **Code**: adapt the output of the headers and the redirects, then `vite/preview/`, until the browser tests pass.
2. **Configuration**: the site owner opens the account and replaces the two secrets. The `deploy` job uploads the same `dist/` and gives its address to the smoke test, first for a preview, which must stay out of the search engines as those of `issoufi-fr.pages.dev` do.
3. **DNS**: add the domain at the new host and wait for its certificate, then change the record of `issoufi.fr`. An apex domain needs an [ALIAS or a flattened CNAME, or else an A record](https://docs.netlify.com/manage/domains/configure-domains/configure-external-dns/). The zone may stay at Cloudflare. If it leaves, copy the MX records and the mail names of OVH first, or the mail of the domain stops, then set the redirects of `www` and of HTTP again, in one hop.
4. **After**: keep the old deployment until the smoke test and `check-redirects.mjs` pass on `issoufi.fr`, then delete the project and its token.

A visitor notices nothing when the smoke test passes, but for three things:

- HSTS lasts a year in the browsers that already came: without a valid certificate from the first request, they refuse the site, with no way around.
- A page served at another path than the one it was rendered at, such as one with a slash added, still works, but React renders it again instead of hydrating it (`canHydrate` in `src/utils/prerender.ts`).
- Without JavaScript, the contact address becomes readable: the zone hides it today ([#731](https://github.com/AIssoufi/issoufi.fr/issues/731)).

**Expensive to leave**: the preview server and its tests, which copy the behavior of this host in detail, and the zone, since a mistake there also cuts the mail.

### The trigger of the daily deploy: a Cloudflare Worker

What depends on it, and what another provider makes of it:

- **Kept**: `deploy-production.yml` and `check-deploy-schedule.mjs`, which know a scheduled run by its `scheduled` input, whoever starts it; `check-deploy-schedule-gap.mjs`, but for its warnings, which name Cloudflare; `utils.mjs` and `constants.mjs` of `scripts/deploy-trigger/`, a `fetch` to the API of GitHub that runs wherever JavaScript does.
- **To replace**: `index.mjs` and `wrangler.jsonc` of the same folder, the entry point and the crons of a Worker, and the `GITHUB_DISPATCH_TOKEN` secret that it holds.

Two replacements:

- **[cron-job.org](https://cron-job.org/en/faq/)**, free, sends a `POST` with its own headers and body, in the [time zone](https://docs.cron-job.org/rest-api.html) of Paris, and an e-mail on a failure. What it lacks: the settings live in an account, not in the repository, and its documentation does not say how it stores the header that holds the token.
- **The crons of GitHub alone**, already in `deploy-production.yml` as the fallback. What they lack: punctuality, the reason for the Worker ([0016](0016-cloudflare-worker-deploy-trigger.md)).

Steps: the site owner creates a token limited to the workflows of this repository, sets the new trigger at 6:05 and 6:35 in Paris (a `workflow_dispatch` of `deploy-production.yml` on `develop`, with `scheduled` set to `true`), checks its run the next morning, then deletes the Worker and revokes its token. The code then loses `scripts/deploy-trigger/`, and the warnings their words. No DNS changes. A visitor only gets the changes of the day later if the trigger fails.

**Expensive to leave**: nothing. It is the cheapest of the three.

### The CI: GitHub Actions

What depends on it, and what another provider makes of it:

- **Kept**: the scripts of `package.json` that the jobs run, and the public Playwright image of the WebKit jobs. As long as the repository stays on GitHub, also release-please, Dependabot and the rulesets.
- **To adapt**, for the format of the logs, the outputs and the summaries: `annotations.mjs`, `step-output.mjs` and `job-summary.mjs` of `scripts/ci/utils/`, and the `github` reporter of `playwright.config.ts`.
- **To rewrite**: `.github/workflows/` and `.github/actions/`, but for what CircleCI reads (below); the scripts that read or start the runs of GitHub Actions (`check-develop-ci.mjs`, `merge-release-pr.mjs`, `write-deploy-report.mjs`, `check-deploy-schedule*.mjs`, `scripts/deploy-trigger/`); those that check the workflow files (`check-action-pins.mjs`, `check-checkout-credentials.mjs`, `check-playwright-image.mjs`, `actionlint`).

Two replacements, for a repository that stays on GitHub:

- **[GitLab CI/CD](https://docs.gitlab.com/ci/ci_cd_for_external_repos/)** runs the same commands. What it lacks: a CI for an outside repository needs a paid plan, it ignores the pull requests of forks, and each workflow is written again in `.gitlab-ci.yml`, whose reused parts are ["not exact matches"](https://docs.gitlab.com/ci/migration/github_actions/) of the actions.
- **[CircleCI](https://circleci.com/docs/guides/orchestrate/use-a-github-actions-workflow-file-as-your-pipeline-configuration/)** can read a workflow file of GitHub as it is, in preview. What it lacks there: `concurrency`, the filters and the crons of `on:`, and the releases and deployments of GitHub. Its [open source plan](https://circleci.com/open-source/) is not for this repository, whose license is not open source ([0033](0033-polyform-strict-license.md)).

Steps:

1. **Code**: move the checks first, and run both CIs side by side until they agree. Then move the deploy and its smoke test, then the release, the daily deploy and the hourly check.
2. **Configuration**: the site owner gives the new CI the secrets of the host and a key that may push to `main`, and changes the required checks of the rulesets.
3. **After**: delete the workflows, then the secrets of GitHub and the old deploy key.

No DNS changes, and a visitor notices nothing: the same `dist/` goes online.

**Expensive to leave**: the daily release and deploy, whose scripts are written for the API of GitHub. Leaving GitHub itself costs far more: the tickets, the deviations, the pull requests, the releases and the whole [workflow of the agents](../ai-workflow/README.md) live there, and `/code` and `/method` point to it.

### What `src/` holds

No file of `src/` depends on a provider for its behavior, so no ticket follows. Two conventions of `src/utils/pages.ts` suit this host: the not found page of each language is a `404.html` in its folder, and a page is a file named after its path. The routes of `App.tsx` match the case of a path, as this host does. The other mentions are comments, links to profiles and the texts of the project cards. [#727](https://github.com/AIssoufi/issoufi.fr/pull/727), open on this date, adds comments that only Cloudflare reads around the e-mail links of the legal page: another host serves them as plain comments.

## Alternatives considered

- **A port, a fake adapter and a contract suite per provider**, as an app that calls a payment or a database needs: left out on purpose. A static site that calls no provider has no call to put behind a port, no SDK for a lint rule to refuse, and nothing to fake. The browser tests and the smoke test already hold a new host to what the site expects.
- **A layer above the headers, the redirects or the deploy**, to write the format of any host: code to maintain every day for a change that may never come.
- **A second host or CI kept ready**: one more account, and secrets in two places.

## Consequences

No figure moves: no code, page or workflow changes.

- A plan that counts the deploys or the minutes of a CI has to cover those of the site. Read on 2026-12-24 with `gh api`, from the runs of `ci.yml` since 2026-11-24: 23 on `main`, each a production deploy, and 372 in all. The jobs of the last one on `main` (run 51253904915) took 13 min 13 s added up.
- A pull request that adds a file tied to a provider makes this record incomplete, and no check says so.

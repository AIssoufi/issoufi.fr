# Tooling

The tools that let several agents work on this repository at the same time. What every repository of the owner shares, with the versions of the tools and how they hand over to each other, is on the [Tooling page of the agentic architecture](https://github.com/AIssoufi/AIssoufi/blob/main/docs/agentic-architecture/tooling.md). This page says what this repository adds or does differently.

## Claude Code

Every agent is a [Claude Code](https://claude.com/claude-code) session: the master of this repository in its main checkout on `develop`, and one session per ticket in its worktree ([roles](roles.md)). They read [`AGENTS.md`](../../AGENTS.md), which [`CLAUDE.md`](../../CLAUDE.md) imports, at every turn, so it holds only the rules that a session cannot know it needs, one line each. A rule that holds for some files only is in [`.claude/rules/`](../../.claude/rules/), and loads when a session reads or edits one of them. The skill [`run-issoufi.fr`](../../.claude/skills/run-issoufi.fr/SKILL.md) says how to install, start, check and stop the site, in a cloud session too.

## The tmux fleet

Every session runs on the owner's server, in its own window of the tmux session `fleet`, with Remote Control, so that the owner follows and answers it from the phone. The name of the window is the name of the session and its address: `issoufi.fr` for the master, the ticket for a ticket session (`ISF-35`), `designer` for the designer ([roles](roles.md)). The sessions talk with the `SendMessage` tool of Claude Code, addressed to that name: `DONE:` or `WAITING:` from a ticket session to the master ([messages](roles.md#messages)).

The server has no screen: a ticket session checks its change in a headless Chromium that it drives with `playwright-cli`, in a browser session named after its ticket ([checks](checks.md)). It shares 4 cores with a dozen sessions, so the heavy commands, such as a build or a browser test run, go through the `heavy.sh` script of the owner's setup, which runs two of them at most at once ([checks](checks.md#tests)).

## Worktrunk

Each ticket gets its own [Worktrunk](https://github.com/max-sixty/worktrunk) worktree, in `~/Sources/worktrees/<repo>.<ticket>` on the owner's server. The hooks of this repository, in [`.config/wt.toml`](../../.config/wt.toml), run in each new worktree before anything else, at the same time:

| Hook                  | Command                                            | Why                                                                                                                                           |
| --------------------- | -------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------- |
| `pre-start` `install` | `pnpm install --frozen-lockfile`                   | A new worktree has no dependencies yet                                                                                                        |
| `pre-start` `port`    | `echo PORT={{ branch \| hash_port }} > .env.local` | A port between 10000 and 19999, stable for its branch, so that several worktrees serve the app at once ([development](../development.md#run)) |

## Commits

commitlint checks each commit message, in the `commit-msg` hook of Husky and in the `commits` job of the CI, with the Conventional Commits rules and a rule of this repository: every commit names its ticket in a `Refs: ISF-<n>` footer ([#322](https://github.com/AIssoufi/issoufi.fr/issues/322)). On a branch named after a ticket, the `prepare-commit-msg` hook adds that footer when the message has none. The release commits of release-please and the commits of Dependabot are exempt, and the title of a pull request, which GitHub writes in the merge commit, is linted without the footer, again whenever the pull request is edited: a session fixes a title with `gh pr edit --title`, without a push.

## CI and Cloudflare

The workflows of [`.github/workflows/`](../../.github/workflows/):

| Workflow                 | Runs                                                                                                                                                          |
| ------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `ci.yml`                 | On each pull request and push to `develop` and `main`: format, lint, types, tests, commits, build, browser and visual tests, then the deploy and a smoke test |
| `pull-request-title.yml` | On each pull request opened, pushed, edited or reopened: lints its title with commitlint, so that a title fixed with `gh pr edit` is checked without a push   |
| `release.yml`            | On each push to `develop`: release-please keeps the release pull request up to date ([releases](../releases.md))                                              |
| `standalone-build.yml`   | For each release of `release.yml`, or by hand with a tag: attaches the standalone build to its release ([releases](../releases.md#standalone-build))          |
| `deploy-production.yml`  | Every morning: releases `develop` to `main`, which deploys production ([deployment](../deployment.md))                                                        |
| `rebuild.yml`            | Every month: rebuilds production, so that the years of experience stay right                                                                                  |
| `live-check.yml`         | Every hour, and by hand: runs the smoke test and the redirect check against production ([deployment](../deployment/live-check.md))                            |

The site is hosted on Cloudflare Pages, and each branch gets a preview at `<branch>.issoufi-fr.pages.dev`, where a change can be checked as visitors will see it. A Cloudflare Worker, the deploy trigger of [`scripts/deploy-trigger/`](../../scripts/deploy-trigger/), starts the daily deploy, since GitHub's scheduler delays or drops its runs ([#321](https://github.com/AIssoufi/issoufi.fr/issues/321), [decision 0016](../decisions/0016-cloudflare-worker-deploy-trigger.md)).

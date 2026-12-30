# issoufi.fr

The portfolio of Adam Issoufi, in French and English: React, styled-components, rendered at build time by Vite, on Cloudflare Pages. How it works is in the [README](README.md) and [`docs/`](docs/).

## Never

- Never change the rulesets, the deploy key or the `DEPLOY_KEY` secret: the site owner alone manages them.
- Never request Google, not even for a font: the fonts are served from `public/fonts/`.
- Never add a resource of another origin, an inline script (a JSON-LD data block is none) or `eval` before a change of the Content Security Policy (`vite/constants/headers.ts`), which allows the files of the site only.
- Never edit `CHANGELOG.md` or the version: release-please writes them from the commits.
- Never open a pull request against `main`, which is production and which the daily deploy updates.

## Workflow

- **Branches**: `develop` is the default and integration branch. Rulesets refuse direct pushes, force pushes and deletions on it and on `main`: every change goes through a pull request against `develop`.
- **Tickets**: one Worktrunk worktree per ticket, on a branch named after its reference (`ISF-35`), started with the `ticket-worktree` skill rather than a bare `wt switch --create`; its pull request says `Closes #35`. Bring `develop` in with a rebase and `git push --force-with-lease`, never a merge.
- **Deviations**: a gap or a choice the ticket leaves open becomes an écart, a GitHub issue labelled `deviation` that the designer answers (`ticket-deviations` skill, [deviations](docs/ai-workflow/deviations.md)), and the work goes on.
- **Commits**: Conventional Commits (commitlint), with `feat` and `fix` only for what a visitor of the site notices: they fill the changelog.
- **Checks**: local checks are targeted, the CI runs everything. Leave `pnpm test:coverage`, the whole `pnpm test:browser` and `pnpm test:visual` to the CI.
- **Generated files** are committed and never built by the CI: a change of a text, a data file, a page that the CV reads, the colors, the fonts or the logo makes some of them stale (`.claude/rules/generated-files.md`).

## Documentation

- Describe a change in the `docs/` file of its topic, and keep the README an overview for visitors of the repository.
- A change of how the agents work (roles, tickets, checks, deviations) updates [`docs/ai-workflow/`](docs/ai-workflow/README.md).
- A pull request that changes a tool writes its ADR in [`docs/decisions/`](docs/decisions/README.md) and its step of [`docs/evolution.md`](docs/evolution.md), with figures measured before the change.
- Add a rule or a pitfall only when the code does not show it: in the file of `.claude/rules/` that covers its files, or here when it holds everywhere.

## Read before

- Installing, running, building or testing the site: the skill `run-issoufi.fr` (`.claude/skills/run-issoufi.fr/SKILL.md`).
- Running another script of `package.json`: the script, and what it does in [docs/development.md](docs/development.md).
- Writing a test: the pitfalls of [docs/testing.md](docs/testing.md#pitfalls).
- Questioning a rule: its reason, in [docs/conventions.md](docs/conventions.md) or the `docs/` file of its topic.

## Rules of some files only

`.claude/rules/` holds the rules of the components, pages, styles, texts, assets, tests and generated files. Claude Code loads each one with the files that its `paths` name. Any other agent reads those that cover a file before it changes it: `grep -A9 '^paths:' .claude/rules/*.md` lists them.

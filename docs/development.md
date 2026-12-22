# Development

## Prerequisites

- Node.js 26 or later (`engines` of `package.json`): on an older one, `pnpm install` stops and names the version it wants (`engineStrict` of `pnpm-workspace.yaml`). `.nvmrc` gives the version that the CI and the deploy use.
- pnpm 12. Another version downloads the one of the `packageManager` field of `package.json`, which the CI installs, and hands each command over to it ([0031](decisions/0031-pnpm-switches-to-pinned-version.md)). To move pnpm, change that field and run `pnpm install`, which records the new version in the first YAML document of `pnpm-lock.yaml`: without it, `pnpm install --frozen-lockfile` fails, in the CI too.
- Chromium for the browser tests and the generators, and WebKit for the phone tests, installed once:
  `pnpm exec playwright install --only-shell chromium webkit`.
  On Linux, WebKit needs system libraries too: `pnpm exec playwright install-deps webkit`.

## Run

```bash
pnpm install
pnpm dev        # http://localhost:3000
```

- Each worktree gets its own port, written as `PORT` in its `.env.local`.
- `pnpm dev`, `pnpm preview`, the browser tests and the screenshot comparison use it.
- A server stops at once when its port is taken, rather than moving to another one.
- The agents follow the skill [`run-issoufi.fr`](../.claude/skills/run-issoufi.fr/SKILL.md), which also gives the known failures.

## Scripts

| Script                        | Purpose                                                 |
| ----------------------------- | ------------------------------------------------------- |
| `pnpm dev`                    | Dev server                                              |
| `pnpm build`                  | Type-check, then build to `dist/`                       |
| `pnpm preview`                | Serve `dist/`                                           |
| `pnpm test`, `test:watch`     | Unit tests                                              |
| `pnpm test:coverage`          | Unit tests with coverage, which must stay at 100 %      |
| `pnpm test:browser`           | Browser tests, on the build                             |
| `pnpm test:visual [--base]`   | Compare the screenshots of every page with `develop`    |
| `pnpm typecheck`              | Type-check the app, the Node.js code and the scripts    |
| `pnpm lint`                   | ESLint, with the accessibility rules of jsx-a11y        |
| `pnpm knip`                   | Unused files, exports and dependencies                  |
| `pnpm format`, `format:check` | Prettier                                                |
| `pnpm size`                   | Check the size of the scripts, after a build            |
| `pnpm smoke-test [url]`       | Check the files and redirects of `dist/` once deployed  |
| `pnpm build:standalone`       | Build the site that opens from the disk                 |
| `pnpm og-image`, `pnpm icons` | Regenerate the link previews and the icons              |
| `pnpm cv`, `pnpm cv:check`    | Regenerate the CVs, or only check that they still match |
| `pnpm cv:audit <folder>`      | Text and page images of the CVs to [audit](cv-audit.md) |

The generators are described in [Assets](assets.md#generated-files).

`tsc` is TypeScript 7, installed under the name `typescript7`. The `typescript` package, which ESLint and the tests import, holds the API of TypeScript 6, since TypeScript 7.0 ships none ([0032](decisions/0032-typescript-7.md)); its compiler runs with `pnpm exec tsc6`.

## Checks

- On commit, a Git hook runs ESLint and Prettier on the staged files, then commitlint on the message.
- On a ticket branch (`ISF-35`), the `prepare-commit-msg` hook adds the footer `Refs: ISF-35` to a message that has no `Refs:` footer yet, before the editor opens. It leaves merge and squash messages alone.
- commitlint checks Conventional Commits and the `Refs: ISF-<n>` footer ([`commitlint.config.mjs`](../commitlint.config.mjs), with its rule in [`scripts/commits/`](../scripts/commits/)).
  The CI lints the commits of a pull request with it, and its title as a commit header without the footer ([`title.config.mjs`](../scripts/commits/title.config.mjs)), since GitHub writes the title in the merge commit.
  The title has a workflow of its own, [`pull-request-title.yml`](../.github/workflows/pull-request-title.yml): it runs on each push to the pull request, and again on each edit of it, which starts no other check. A fixed title needs no new commit.
- A lint error stops the commit.
- The CI also lints the workflows with actionlint and ShellCheck.
  To run them locally: `brew install actionlint shellcheck`, then `actionlint`.
- The same job fails on an action of a third party that a workflow or an action does not pin by the SHA of a commit, and on the image of a container or a service of a job that a workflow does not pin by its digest ([Dependencies](deployment.md#dependencies)).
  To run the check locally: `node scripts/ci/check-action-pins.mjs`.
- The same job fails on a checkout that keeps its git credentials without a comment naming the step that uses them ([Workflows](conventions.md#workflows)).
  To run the check locally: `node scripts/ci/check-checkout-credentials.mjs`.
- The same job fails on an image of Playwright whose tag names another version than `@playwright/test` in the lockfile, since its browsers would not launch ([In WebKit](testing.md#in-webkit)).
  To run the check locally: `node scripts/ci/check-playwright-image.mjs`.

# Checks

A ticket session checks its own change, in this order (`verify-and-merge` skill): in the browser before the pull request, so that the CI and the owner never spend time on a change that does not work on screen; then with tests that keep what it checked; then with the CI, before its merge.

## In a headless browser

The session starts the app of its worktree on its own port (`pnpm dev` reads the `PORT` of `.env.local`), in the background, and drives it with `playwright-cli`, a headless Chromium whose session takes the ticket's name (`-s=ISF-35`), since the owner's server has no screen. For each acceptance criterion, it reads the page, acts like a visitor, checks the result, takes a screenshot and reads it, and reads the console, which must hold no new error or warning. It also tries the edges the ticket implies: an empty list, a long text, a reload, the back button, the keyboard, and the widths of the breakpoints. What only an iPhone shows becomes a deviation for the owner, checked in the iOS Simulator of the owner's Mac.

A change with nothing to see in a page, such as the CI, a script or the docs, runs the real thing instead: the command, the build or the workflow.

## Tests

What the session checked by hand becomes tests: unit tests of the logic with its edge cases, component tests of the states, a browser test of a flow it adds or changes, and, for a bug, a test that fails without the fix. It never skips, disables or loosens a test, a lint rule or a threshold to get green.

Then it runs the checks of what its change touches, and leaves the full suites to the CI, which runs them all again on each push. A dozen sessions share the 4 cores of the owner's server, where two full suites at once filled the machine and slowed every session down. Outside the CI, Vitest runs 2 workers at most and Playwright 1 (`vite.config.ts`, `playwright.config.ts`).

| Where     | Checks                                                                                                                                                                                                                                                                                                                                                                                                                           |
| --------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Locally   | format and lint of the changed files (`pnpm exec prettier --check <files>`, `pnpm exec eslint <files>`); `pnpm typecheck`; the unit tests of the change (`pnpm vitest related --run --configLoader native <changed files>`); the browser specs the change adds or touches, alone, on Chromium; the generators of the files it changes (`pnpm cv`, `pnpm og-image`, `pnpm icons`); `pnpm build` only when the change can break it |
| In the CI | everything on each push: format, lint, knip, types, every unit test with `pnpm test:coverage`, the build and its size, every browser test with `pnpm test:browser` in Chromium and WebKit, the screenshot comparison of `pnpm test:visual`, and the commits                                                                                                                                                                      |

A heavy command, such as a build, a browser test run or a full suite, goes through `~/.claude/skills/verify-and-merge/scripts/heavy.sh`, which runs two of them at most on the whole server and makes the next one wait for a free slot, so the session starts it in the background. To debug a browser test, it runs that spec alone, after a build:

```bash
heavy.sh pnpm build
heavy.sh pnpm test:browser e2e/<spec>.e2e.ts --project=chromium --workers=1
```

It runs a full suite locally only when the CI cannot run it, such as a red check that the tests of the change do not reproduce.

## Before the merge

The session pushes once its ticket is ready for the pull request, then waits for the CI in the background (`gh pr checks <pr> --watch --fail-fast` as a background task), never in a loop that holds the session. It merges only when each point holds, checked at that moment rather than remembered:

- every acceptance criterion passed in the browser, or is the subject of a deviation that does not block;
- the tests exist and pass;
- every check of the pull request is green on its current head, and the branch holds the latest `develop`;
- no deviation of the ticket labelled `blocks-merge` still waits for an answer: `deviations.pl check ISF-35` prints `blocking_unanswered=0`.

It never merges with `--admin`, and never bypasses a required check.

## What waits for the owner

- a blocking deviation: a choice that would lose or expose data, touch security or a secret, or publish something hard to take back, or a ticket whose core cannot work without the answer ([deviations](deviations.md));
- anything that needs a secret, a ruleset or a deploy key, which only the owner manages.

A look that the ticket and the design do not settle is a deviation that does not block: the session takes the choice that is cheapest to undo, merges, and the designer answers it.

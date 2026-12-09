# Checks

A ticket session checks its own change, in this order (`verify-and-merge` skill): in the browser before the pull request, so that the CI and the owner never spend time on a change that does not work on screen; then with tests that keep what it checked; then with the CI, before its merge.

## In the cmux browser

The session starts the app of its worktree on its own port (`pnpm dev` reads the `PORT` of `.env.local`) and opens it in a cmux browser split of its workspace, where the owner can watch it. For each acceptance criterion, it reads the page, acts like a visitor, checks the result, takes a screenshot and reads the console, which must hold no new error or warning. It also tries the edges the ticket implies: an empty list, a long text, a reload, the back button, the keyboard, and the widths of the breakpoints.

A change with nothing to see in a page, such as the CI, a script or the docs, runs the real thing instead: the command, the build or the workflow.

## Tests

What the session checked by hand becomes tests: unit tests of the logic with its edge cases, component tests of the states, a browser test of a flow it adds or changes, and, for a bug, a test that fails without the fix. Then it runs every check of the CI (format, lint, types, tests, build, browser and visual tests). It never skips, disables or loosens a test, a lint rule or a threshold to get green.

## Before the merge

The session merges only when each point holds, checked at that moment rather than remembered:

- every acceptance criterion passed in the browser, or is the subject of a deviation that does not block;
- the tests exist and pass;
- every check of the pull request is green on its current head, and the branch holds the latest `develop`;
- no deviation of the ticket labelled `blocks-merge` still waits for an answer: `deviations.pl check ISF-35` prints `blocking_unanswered=0`.

It never merges with `--admin`, and never bypasses a required check.

## What waits for the owner

- a blocking deviation: a choice that would lose or expose data, touch security or a secret, or publish something hard to take back, or a ticket whose core cannot work without the answer ([deviations](deviations.md));
- anything that needs a secret, a ruleset or a deploy key, which only the owner manages.

A look that the ticket and the design do not settle is a deviation that does not block: the session takes the choice that is cheapest to undo, merges, and the designer answers it.

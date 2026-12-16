# Life of a ticket

```mermaid
flowchart LR
  issue[Issue with a priority] --> session[Ticket session in its worktree]
  session --> browser[Check in a headless browser]
  browser --> tests[Tests]
  tests --> pr[Pull request against develop]
  pr --> ci[CI]
  ci --> merge[Merge into develop]
  merge --> deploy[Daily deploy to main]
```

## 1. An issue

A ticket is a GitHub issue, written in English with its context, a proposed solution and its acceptance criteria, in the `issoufi.fr roadmap` project. The reference of a ticket, such as `ISF-35`, is the autolink of issue `#35`.

The `Priority` field of the project orders the work:

| Priority | For                                                                                     |
| -------- | --------------------------------------------------------------------------------------- |
| P0       | a broken build or deploy, the site down, a secret in the code, an exposed vulnerability |
| P1       | a bug a visitor sees, a missing CI check                                                |
| P2       | migrations, dead tools, missing tests, technical debt                                   |
| P3       | improvements and polish                                                                 |

Within a priority, the oldest ticket goes first. The master leaves out the issues labelled blocked, question, on hold, wontfix, duplicate, epic, needs-owner or waiting, and never runs together two tickets whose titles name the same feature or file.

## 2. A ticket session

The master starts each ticket (`launch-worker.sh ISF-35`, `repo-master` skill): a Worktrunk worktree in `~/Sources/worktrees/<repo>.<ticket>` (`issoufi.fr.ISF-35`) on a branch named after the ticket, made from `develop`; a window of the tmux session `fleet` named after the ticket; and in it a Claude session with Remote Control and the master's model and effort, whose only instruction is `Traite le ticket ISF-35.`. The worktrees sit apart from the main checkout, each with its own port. A ticket started by hand, without a master, gets the same worktree from the `ticket-worktree` skill.

The session reads the issue with its comments, the [`CLAUDE.md`](../../CLAUDE.md) of the repository and the docs they point to, then implements the ticket in small commits. What it must decide without an answer becomes a [deviation](deviations.md), never a pause.

## 3. A pull request

Before the pull request, the session runs the app of its worktree on its own port, checks each acceptance criterion in a headless browser with `playwright-cli`, turns what it checked into tests, and runs the checks of what its change touches, leaving the full suites to the CI ([checks](checks.md)). It commits with Conventional Commits and a `Refs:` footer, rebases on `develop` (never a merge), and opens the pull request against `develop`, with `Closes #<number>`, its test plan and the keys of its deviation issues.

## 4. The merge

The session waits for the CI in the background, never in a loop that holds it, and fixes it. When every point of the [checks before the merge](checks.md#before-the-merge) holds, it merges its own pull request, at the head the CI checked, with a merge commit whose body is `Closes #<number>`, so that release-please does not list a change twice, and deletes the remote branch. It sends `DONE:` to the master, which closes its window, removes its worktree and starts the next ticket.

A pull request that cannot merge, because of a blocking deviation or a failure the session cannot fix, stays open: the session sends `WAITING:` ([messages](roles.md#messages)), and the designer reads its deviations on GitHub, where it opened them as it went. It finishes the ticket when the answer comes.

## 5. The deploy

A merge does not reach the site at once. Every morning, a scheduled workflow releases `develop` to `main`, which deploys issoufi.fr ([deployment](../deployment.md), [releases](../releases.md)).

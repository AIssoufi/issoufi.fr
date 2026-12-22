# Roles

Each agent is a Claude Code session that follows the skills of the owner's setup, on the owner's server, in a window of the tmux session `fleet` named after its role or its ticket ([tooling](tooling.md#the-tmux-fleet)): this page says who decides what.

| Role           | Runs in                                                                             | Decides                                                                                                    | Never does                                               |
| -------------- | ----------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------- | -------------------------------------------------------- |
| Owner          |                                                                                     | the look of the site, new features, a rewrite, secrets, rulesets and deploy keys; which tickets come first |                                                          |
| Designer       | the fleet window `designer`, reading `develop` and the `deviation` issues on GitHub | the answers to the deviations: a text, a color, a state or a behavior that no source settles               |                                                          |
| Master         | the main checkout, on `develop`, in the fleet window `issoufi.fr`                   | which ticket starts next, and how many run at once (three by default)                                      | implement, review or merge a ticket; edit the repository |
| Ticket session | one Git worktree and one fleet window, both named after its ticket                  | how to implement its ticket, its provisional choices, and its merge once every check holds                 | wait for an answer; start another ticket                 |

## The owner

Starts the master (`/repo-master`) and talks to it in its window, or from the phone with Remote Control: the state of the tickets, a ticket to start now, the number of sessions at once, a pause. The owner may also talk to a ticket session directly, in its window or from the phone. What the owner says comes first. The owner answers the deviations labelled `needs-owner` on their issue, or in a session, which writes the answer on the issue.

## The designer

One Claude Code session for every repository of the owner (`fleet-designer` skill), in the fleet window `designer`. It reads the deviations of the ticket sessions, the GitHub issues labelled `deviation` and `needs-designer`, following its guide, [`docs/deviations/README.md`](../deviations/README.md). It answers each one on its issue with a `Décision :` comment, then closes it when the provisional choice stays, removes `needs-designer` when a change is wanted, or replaces it with `needs-owner` when only the owner can settle it ([deviations](deviations.md)). Those labelled `blocks-merge` come first: they hold back the merge of their ticket.

A new design (a brief, mockups, images) comes as a design package: the designer writes it in `~/Design/issoufi.fr/<YYYY-MM-DD>-<name>/` on the server, puts its screens in the design artifact of the site, their only source, and opens one issue `Paquet de design : <nom>` labelled `design-package`. The master starts that issue like a ticket: its session copies nothing into the repository, opens one issue per ticket of the `TICKETS.md` of the package, which the master starts like any other, and closes the issue of the package. The session of such a ticket reads the package in that folder, and commits only the files that the site serves, in `public/`.

## The master

One per repository (`repo-master` skill). It stays open for days, so it keeps its context small: scripts do the work, and its state lives on disk, in `~/.claude/tickets/issoufi.fr/`, so that a compaction or a `/clear` loses nothing.

It takes the open issues by priority, and starts one ticket session per ticket, in a fleet window named after the ticket, with its own model and effort and the single instruction `Traite le ticket ISF-35.`. It routes the answers to the deviations (`deviations.pl answered`): it tells the session of the ticket while that session is open, and a deviation released for a change once its ticket is closed is a ticket of its own, which it starts like any other. After a merge, it closes the session's window and removes its worktree and branches, then any other worktree whose work is merged.

## Ticket sessions

One per ticket (`ticket-worker` skill). A ticket session reads the issue with its comments, and works in its own worktree with its own port. It opens every gap or decision it makes alone as a deviation, a sub-issue of its ticket, and keeps going. It checks the change in a headless browser with `playwright-cli`, writes the tests, runs the checks of what its change touches, opens the pull request and merges it once every check of the CI holds ([checks](checks.md)). Then it reports to the master and stops: the next ticket gets a new session.

## Messages

The ticket sessions and the master talk with the `SendMessage` tool of Claude Code, addressed to the name of a window (`issoufi.fr`, `ISF-35`), each message starting with a keyword:

| Message                                                                                 | Sent by          | Means                                                                                                                                          |
| --------------------------------------------------------------------------------------- | ---------------- | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| `DONE: ISF-35 PR #580 merged (a1b2c3d). Écarts: ISF-610.`                               | a ticket session | merged: the master closes its window and removes its worktree, then starts the next ticket                                                     |
| `WAITING: ISF-35 PR #580 open, not merged: <reason>`                                    | a ticket session | waits for an answer or a fix it could not make: its window stays open, its slot frees                                                          |
| `L'écart ISF-610 a une réponse : applique-la dans ce ticket, ta pull request le ferme.` | the master       | a deviation of the ticket was answered with a change: the session reads the decision on its issue and applies it before it finishes its ticket |
| `L'écart ISF-610 est tranché : le choix provisoire reste.`                              | the master       | a deviation of the ticket was answered without a change: a ticket that waited for it may merge                                                 |

A ticket session sends nothing else: no progress report and no question. A question it would ask becomes a deviation.

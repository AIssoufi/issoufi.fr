# AI workflow

The site owner decides, and the designer settles what the design leaves open. [Claude Code](https://claude.com/claude-code) sessions implement, check and ship the tickets: one master session for the repository, and one session per ticket, each in a window of the tmux session `fleet` on the owner's server.
The skills and scripts live in the Claude Code setup of the owner (`~/.claude`); this repository holds their work, and its GitHub issues labelled `deviation` hold the gaps the designer answers.

```mermaid
flowchart LR
  owner([Site owner]) -- requests, answers --> master[Master session]
  master -- one ticket each --> sessions[Ticket sessions]
  sessions -- DONE, WAITING --> master
  sessions -- deviations --> deviations[(deviation issues)]
  designer([Designer]) -- answers --> deviations
  sessions -- merge --> develop[develop]
  develop -- every morning --> prod[issoufi.fr]
```

## Topics

| File                                    | Content                                                                                                                                       |
| --------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------- |
| [Roles](roles.md)                       | The owner, the designer, the master and the ticket sessions, what each one decides, and their messages                                        |
| [Life of a ticket](ticket-lifecycle.md) | From an issue to a ticket session, a browser check, a pull request, its merge and the daily deploy                                            |
| [Checks](checks.md)                     | What a ticket session checks before its pull request, what it leaves to the CI, what it checks before its merge, and what waits for the owner |
| [Deviations](deviations.md)             | The gaps and lone decisions of the ticket sessions, as GitHub issues labelled `deviation` that the designer answers                           |
| [Tooling](tooling.md)                   | Claude Code, the tmux fleet, Worktrunk and its hooks, commitlint, the CI and Cloudflare in this repository                                    |

## Guardrails in the repository

A rule that matters is also checked by the code, so an agent that misses it fails the CI:

- a test refuses a raw value in a style file;
- ESLint refuses a relative import without its extension, a direct `styled-components` import, a `ul` outside `List`, a link to a new tab outside `NewTabLink`, a bare `page.goto` in the specs of the `webkit` project, a comment line over 100 characters and the accessibility mistakes of the JSX that the recommended rules of jsx-a11y report;
- knip refuses a file that no entry point reaches, an export that no other module imports (a type that its own file uses may stay) and a dependency that nothing uses;
- the specs check each page and every generated file;
- the browser tests check the layout, the accessibility and the security policy.

The rules that the code does not show are in [`CLAUDE.md`](../../CLAUDE.md) and [`.claude/rules/`](../../.claude/rules/), one line each, and their reasons in [conventions](../conventions.md).

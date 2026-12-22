# Testing

| Level              | Tools                                  | Command                                |
| ------------------ | -------------------------------------- | -------------------------------------- |
| Unit and component | Vitest, Testing Library, jsdom         | `pnpm test`                            |
| Browser            | Playwright, Chromium, WebKit, axe-core | `pnpm build`, then `pnpm test:browser` |
| Screenshots        | Playwright, Chromium                   | `pnpm test:visual`                     |

Outside the CI, Vitest runs 2 workers at most and Playwright 1, since a dozen agent sessions share the 4 cores of the owner's server: a session runs the tests of its change, and the CI runs every suite with the defaults of both ([checks](ai-workflow/checks.md#tests)).

| Read                                                      | When                                                                     |
| --------------------------------------------------------- | ------------------------------------------------------------------------ |
| [Unit and component tests](testing/unit-tests.md)         | Writing or fixing a `*.spec.*` file                                      |
| [Browser tests](testing/browser-tests.md)                 | Writing or fixing an `e2e/*.e2e.ts` file, or reading what they check     |
| [WebKit](testing/webkit.md)                               | A test runs in WebKit, or the version of Playwright changes              |
| [Preview server](testing/preview-server.md)               | A test depends on what `pnpm preview` answers: status, headers, redirect |
| [Screenshot comparison](testing/screenshot-comparison.md) | Running `pnpm test:visual`, or reading its report                        |

## Pitfalls

Read those of the kind of test you write:

- [Vitest and jsdom](testing/unit-tests.md#pitfalls)
- [Playwright](testing/browser-tests.md#pitfalls)

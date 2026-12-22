# issoufi.fr

[![CI](https://github.com/AIssoufi/issoufi.fr/actions/workflows/ci.yml/badge.svg?branch=develop)](https://github.com/AIssoufi/issoufi.fr/actions/workflows/ci.yml)
[![Deploy to production](https://github.com/AIssoufi/issoufi.fr/actions/workflows/deploy-production.yml/badge.svg)](https://github.com/AIssoufi/issoufi.fr/actions/workflows/deploy-production.yml)

The portfolio of **Issoufi ADAM**, senior fullstack developer (Node.js, TypeScript, React).
A bilingual React app, built and maintained with a team of AI agents.

**Live: [issoufi.fr](https://issoufi.fr/)** · [English version](https://issoufi.fr/en/)

<a href="https://issoufi.fr/en/"><img src="docs/images/home.webp" alt="The home page of issoufi.fr" width="720"></a>

[Highlights](#highlights) · [Tech stack](#tech-stack) · [AI workflow](#ai-workflow) · [Getting started](#getting-started) · [Documentation](#documentation) · [License](#license)

## Highlights

- **Fast and accessible**: Lighthouse 100 in accessibility, best practices and SEO, 98 to 100 in performance.
- **Tested in depth**: over 5,000 unit tests at 100 % coverage, and over 600 browser tests in Chromium, from phones to large screens, with those of phones in WebKit too. Each pull request compares the screenshots of every page with `develop`.
- **One HTML file per page and language**: the home page, in four sections, and the legal page each get their own, rendered at build time so it shows before any script runs, with its title, description, preview image and structured data, for search engines and link previews.
- **Shipped every morning**: a Cloudflare Worker starts the workflow that releases `develop` and deploys it to production.
- **Built with AI agents**: one Claude agent per ticket, each change reviewed by other agents.

## Tech stack

| Area           | Tools                                                        |
| -------------- | ------------------------------------------------------------ |
| UI             | React 19, TypeScript 7                                       |
| Build          | Vite 8                                                       |
| Styles         | styled-components with xstyled design tokens                 |
| Routing, i18n  | React Router 8, i18next (French, English)                    |
| Tests          | Vitest 5, Testing Library, Playwright, axe-core              |
| Hosting, CI/CD | Cloudflare Pages and Workers, GitHub Actions, release-please |

## AI workflow

```mermaid
flowchart LR
  owner([Site owner]) -- requests --> master[Master session]
  master -- one ticket each --> sessions[Ticket sessions]
  sessions -- deviations --> designer([Designer])
  sessions -- merge --> develop[develop]
  develop -- every morning --> prod[issoufi.fr]
```

- A **master session** starts one session per ticket, by priority, and removes the finished worktrees.
- A **ticket session** delivers its ticket in its own Git worktree: it checks the change in a browser, writes the tests, runs those its change touches, and merges its own pull request once the CI, which runs every suite, is green.
- **Deviations**: what a session decides alone becomes a GitHub issue labelled `deviation`, which the designer answers, so that no session waits.

More in [AI workflow](docs/ai-workflow/README.md).

## Getting started

Requires Node.js 26 or later and pnpm 12.

```bash
pnpm install
pnpm dev                 # http://localhost:3000
pnpm test                # unit tests
pnpm build               # production build in dist/
pnpm test:browser        # browser tests, after a build
```

The browser tests need Chromium and WebKit once: `pnpm exec playwright install --only-shell chromium webkit`.

Outside the CI, Vitest runs 2 workers at most and Playwright 1, so that the agents share one server: run the tests of a change locally, and leave the full suites to the CI ([checks](docs/ai-workflow/checks.md#tests)).

## Documentation

| Guide                                     | Content                                              |
| ----------------------------------------- | ---------------------------------------------------- |
| [Development](docs/development.md)        | Setup, scripts and checks                            |
| [Architecture](docs/architecture.md)      | How the app and its pages are built                  |
| [Assets](docs/assets.md)                  | Images, fonts, icons and the CV                      |
| [CV audit](docs/cv-audit.md)              | How recruiters and AI screeners read the CV          |
| [Testing](docs/testing.md)                | Unit and browser tests                               |
| [Deployment](docs/deployment.md)          | CI, hosting and the daily deploy                     |
| [Releases](docs/releases.md)              | Versions, changelog and standalone build             |
| [Conventions](docs/conventions.md)        | Git, code, styles and accessibility                  |
| [AI workflow](docs/ai-workflow/README.md) | Agents, tickets, checks and deviations               |
| [Evolution](docs/evolution.md)            | How the tools changed since 2021, with the decisions |

## License

The code is under the [PolyForm Strict License 1.0.0](LICENSE.md). You may read it, download it and run it for a noncommercial purpose. You may not change it, publish it again or sell it. [Decision 0033](docs/decisions/0033-polyform-strict-license.md) says why.

What belongs to others keeps its own license:

- **Fonts of the site**: [Inter](public/fonts/inter-OFL.txt), [JetBrains Mono](public/fonts/jetbrains-mono-OFL.txt) and [Space Grotesk](public/fonts/space-grotesk-OFL.txt), under the SIL Open Font License 1.1.
- **Font of the CV**: [Montserrat](scripts/cv/fonts/OFL.txt), under the same license.
- **LinkedIn logo** of the CV: a trademark of LinkedIn.
- **Pedals** in the pictures of the Pedalboards project: the property of their authors.
- **`.github/actionlint-matcher.json`**: from [actionlint](https://github.com/rhysd/actionlint), copyright (c) 2021 rhysd, under the [MIT License](https://github.com/rhysd/actionlint/blob/main/LICENSE.txt).
- **Dependencies**: each under the license of its package.

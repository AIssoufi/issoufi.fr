---
name: run-issoufi.fr
description: Installs, starts, checks and stops the site issoufi.fr, on a port of your choice. Use before running, building, testing or taking a screenshot of issoufi.fr, and when its server, its build or its browser tests fail to start.
---

# Run issoufi.fr

Run every command at the root of the checkout or worktree. The site needs no account, no secret and no test data.

## 1. Before the first start

- **Node.js 26 or later**: `.nvmrc` gives the version of the CI. **pnpm 12**: another version downloads the pinned one by itself.
- **Install**: `pnpm install --frozen-lockfile`. Worktrunk (`wt`) already did it in a worktree that it created.
- **Browsers**, for the browser tests and the generators only, once per machine: `pnpm exec playwright install --only-shell chromium webkit`. On Linux, WebKit also needs `pnpm exec playwright install-deps webkit`. Skip it where the environment brings its own Chromium.
- **`PORT`** is the only variable, and it is optional: Worktrunk writes it to the `.env.local` of each worktree.

## 2. Start

`pnpm dev`, `pnpm preview`, `pnpm test:browser` and `pnpm test:visual` use `PORT`: the one of the command, else the one of `.env.local`, else 3000 for `pnpm dev` and 4173 for the others. A taken port stops the server (`strictPort`).

Start the server as a background task of your shell tool, or with `&` at the end, with its output in a file:

```sh
PORT=14321 pnpm dev > <your temporary folder>/dev.log 2>&1
```

It is ready when this exits 0, in a few seconds:

```sh
curl -sf --retry 60 --retry-delay 1 --retry-connrefused -o /dev/null http://localhost:14321/
```

- French, the default language: `http://localhost:14321/`. English: `http://localhost:14321/en/`.
- The dev server fills the page in the browser: read it with a browser, not with `curl`. The home page of the default language opens in the language last chosen with the toggle (`localStorage`).
- **The production build**, which Cloudflare serves and the browser tests read: `pnpm build`, then `PORT=14321 pnpm preview`. It holds the rendered pages, the redirects, the security headers and the 404 pages, which the dev server does not show. Build again after each change.

## 3. Check

Run locally what your change touches, and leave the full suites to the CI: a dozen sessions share one machine.

| Check                                                    | Command                                                            |
| -------------------------------------------------------- | ------------------------------------------------------------------ |
| Format and lint of the changed files                     | `pnpm exec prettier --check <files>`, `pnpm exec eslint <files>`   |
| Types                                                    | `pnpm typecheck`                                                   |
| Unit tests of the change                                 | `pnpm vitest related --run --configLoader native <changed files>`  |
| One unit test file                                       | `pnpm vitest run --configLoader native src/utils/pages.spec.ts`    |
| Build, only when the change can break it                 | `pnpm build`                                                       |
| The browser specs you add or touch, alone, after a build | `pnpm test:browser e2e/logo.e2e.ts --project=chromium --workers=1` |

- **Heavy commands** (the build, the browser tests) go through `~/.claude/skills/verify-and-merge/scripts/heavy.sh <command>` where that file exists: it waits for a free slot of the machine. Elsewhere, such as in a cloud session, run them as they are.
- **The CI alone** runs `pnpm test:coverage`, the whole `pnpm test:browser` and `pnpm test:visual`, with `pnpm format:check`, `pnpm lint`, `pnpm knip`, `pnpm typecheck`, `pnpm build`, `pnpm size`, `pnpm cv:check` and the commits.
- What each script does: `docs/development.md`. The pitfalls of the tests: `docs/testing.md#pitfalls`.

## 4. Stop

```sh
kill $(lsof -ti tcp:14321 -sTCP:LISTEN)
```

`pnpm dev` then ends with `Command failed with exit code 143`, which is the normal stop. The port is free when `lsof -ti tcp:14321 -sTCP:LISTEN` prints nothing, and nothing else stays running. Stop only the server you started, by its port, never by name: other sessions run the same tools.

## 5. Known failures

| Message or symptom                                                                                        | Cause                                                                                           | Fix                                          |
| --------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------- | -------------------------------------------- |
| `Found another Vite dev process for this project at http://localhost:<port>/`                             | One `pnpm dev` runs in this worktree already, and Vite allows one per folder, whatever the port | Use that server, or stop it when it is yours |
| `http://127.0.0.1:<port>/` refuses the connection                                                         | The server may listen on the IPv6 address of `localhost` only                                   | Open `http://localhost:<port>/`              |
| `Port <port> is already in use`                                                                           | Another server holds the port                                                                   | Choose another `PORT`                        |
| `pnpm preview` starts, but every page answers 404; `pnpm test:browser` prints nothing after `[WebServer]` | There is no `dist/`                                                                             | `pnpm build`                                 |
| `pnpm install` stops and names a Node.js version                                                          | Node.js is older than 26 (`engineStrict`)                                                       | Use the version of `.nvmrc`                  |
| `Executable doesn't exist` in a browser test                                                              | The browser of this Playwright version is not installed                                         | The install of the browsers, section 1       |
| The browser tests do not see your change                                                                  | They read `dist/`, not the sources                                                              | `pnpm build` again                           |

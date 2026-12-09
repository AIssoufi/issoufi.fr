# 0031. Let pnpm switch to its pinned version

- Date: 2026-12-08
- Status: Accepted

## Context

[0018](0018-pnpm-12.md) set `pmOnFail: ignore` in `pnpm-workspace.yaml`. Without it, a pnpm 12 of another version switches to the one of the `packageManager` field of `package.json`, and records that version in a first YAML document of `pnpm-lock.yaml`. The dependency graph of GitHub read that first document only: it saw no dependency, so Dependabot raised no security alert ([dependabot/dependabot-core#15904](https://github.com/dependabot/dependabot-core/issues/15904)). The setting cost the switch itself: a machine with another pnpm installed with its own version, with no warning, so `docs/development.md` asked for `pnpm self-update` to the pinned one.

On 2026-11-03, GitHub closed dependabot/dependabot-core#15904 as fixed: the parser of `pnpm-lock.yaml` behind the dependency graph, which is not the one of dependabot-core, now reads the document of the dependencies. Two repositories confirmed it on the issue, one by comparing the SBOM of its graph with `pnpm sbom` (no difference). Two gaps remain, reported there on 2026-11-06 and later: the graph leaves out the packages of the first document, pnpm and its platform binaries, and marks some packages runtime or development against the lockfile, which changes the scope of an alert, not whether it opens.

## Decision

In the pull request of [#353](https://github.com/AIssoufi/issoufi.fr/issues/353), `pmOnFail` leaves `pnpm-workspace.yaml`, so pnpm takes its default, `download`: another pnpm 12 downloads 12.15.0 and hands each command over to it. `pnpm-lock.yaml` gets a first document, which pins pnpm 12.15.0 and its 14 platform binaries with their integrity; the document of the dependencies does not change. `minimumReleaseAgeExclude` still keeps pnpm and `@pnpm/*` out of the 7 days of `minimumReleaseAge`, so that a pin to a recent pnpm installs.

`check-playwright-image.mjs`, which compares the image of Playwright of the CI with the lockfile, read the first `importers:` of the file, as the graph of GitHub did. On the lockfile of two documents, that is the one of pnpm itself, without `@playwright/test`: the check failed on the branch, and would have failed the `workflows` job. Its reader now takes the last document, as pnpm recommends, and the whole file when it has one only.

## Alternatives considered

- **Keeping `pmOnFail: ignore`**: the lockfile stays one document, but each machine runs its own pnpm, which may write the lockfile differently from the CI.
- **`pmOnFail: warn`**: pnpm 12.26.0 prints that the project uses 12.15.0, then runs the install with its own version, as with `ignore`.
- **`pmOnFail: error`**: pnpm 12.26.0 refuses to run (`ERR_PNPM_BAD_PM_VERSION`) until `pnpm self-update`, a step that the switch makes for the contributor.

## Consequences

Measured on 2026-12-08, with Node.js 26.14.0 and pnpm 12.26.0 on the machine, on `2dccae6` before and on the branch after. The packages of the lockfile are the keys of the `packages` section of its document of the dependencies; those of the graph, the npm packages of `GET /repos/AIssoufi/issoufi.fr/dependency-graph/sbom` on `develop` before, and the changes that `GET /repos/AIssoufi/issoufi.fr/dependency-graph/compare/develop...ISF-353` lists after. The same call named the 6 packages added by `36f6227` when tried on that commit, and, from `4ddfd39`, a base of one document, to the branch, exactly the 30 packages that the lockfile changed between them, not the whole lockfile.

| Figure                           | Before (`2dccae6`)       | After                              |
| -------------------------------- | ------------------------ | ---------------------------------- |
| Documents in `pnpm-lock.yaml`    | 1                        | 2                                  |
| Packages of the dependencies     | 536                      | 536                                |
| Packages in the dependency graph | 536, all of the lockfile | 536: no change against `develop`   |
| pnpm that runs the install       | 12.26.0                  | 12.15.0, downloaded the first time |
| `pnpm audit` advisories          | 0                        | 0                                  |

- A change of `packageManager` now needs a `pnpm install`, which updates the first document: `pnpm install --frozen-lockfile`, as the CI runs it, fails on a lockfile that pins another pnpm (`ERR_PNPM_FROZEN_LOCKFILE_WITH_OUTDATED_LOCKFILE`), which `docs/development.md` says.
- The CI runs the same pnpm as before: `pnpm/action-setup` installs the pinned version, so nothing switches there.
- The time of a clean install is not compared: other sessions loaded the machine, with a load average up to 262 on 8 cores, and ten runs of `pnpm install --frozen-lockfile` with `node_modules` deleted, base and branch in turn, ranged from 3.7 to 9.5 s on the base and from 4.9 to 11.2 s on the branch.
- The graph of `develop` is checked again after the merge, on [#353](https://github.com/AIssoufi/issoufi.fr/issues/353).

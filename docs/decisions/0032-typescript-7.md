# 0032. Type-check with TypeScript 7

- Date: 2026-12-16
- Status: Accepted

## Context

[0017](0017-typescript-6.md) moved `typescript` to `^6.0.3` and left TypeScript 7 for later ([#351](https://github.com/AIssoufi/issoufi.fr/issues/351)): `typescript-eslint`, which lints the TypeScript files ([0011](0011-eslint.md)), declares `typescript >=4.8.4 <6.1.0` as its peer dependency. On 2026-12-16, 8.76.0, its latest release, and 8.76.1-alpha.13, its canary, still do.

TypeScript 7.0.2, published on 2026-07-08, is the compiler rewritten in Go. It ships no JavaScript API: its main export gives its version alone, and Microsoft announces a new API for 7.1, a release candidate on 2026-12-16. A tool that imports `typescript`, such as `typescript-eslint`, cannot run on 7.0. The [announcement of TypeScript 7.0](https://devblogs.microsoft.com/typescript/announcing-typescript-7-0/) recommends npm aliases for such projects: TypeScript 7 under a name of its own, for `tsc`, and `@typescript/typescript6`, which re-exports the API of 6.0 and ships a `tsc6` binary, under the name `typescript`.

[#609](https://github.com/AIssoufi/issoufi.fr/pull/609) ran TypeScript 7.0.2 on the project with `pnpm dlx`: it type-checked the app and its tests as they were, and refused two JSDoc casts of `scripts/`, which #609 rewrote in a form that 6.0 accepts too. The tsconfig files set none of the options that 7.0 removes.

## Decision

In the pull request of #351, on the decision of 2026-12-16 written on the issue in the owner's name, `package.json` installs TypeScript under two npm aliases:

```json
"typescript": "npm:@typescript/typescript6@^6.0.2",
"typescript7": "npm:typescript@^7.0.2"
```

- `typescript7` is `typescript` 7.0.2: its `tsc` runs `pnpm typecheck` and the type-check of `pnpm build`. An alias only names the folder of the package in `node_modules`: the `tsc` binary is the same whatever the name.
- `typescript` is `@typescript/typescript6` 6.0.2, which depends on `typescript` 6.0.3 under the name `@typescript/old` and re-exports its API: `typescript-eslint` gets it through its peer dependency, and so do the tests that import it, `vite.config.spec.ts`, which reads the tsconfig files with `ts.readConfigFile`, and `src/theme/testUtils.js`, which parses the style files for the theme spec.
- The alias of TypeScript 7 is not `@typescript/native`, the name of the announcement: `@typescript-eslint/typescript-estree` declares an optional peer dependency of that name, `npm:typescript@>=7.1.0-dev.20261009.1 || >=7.1.0-beta <7.1.0-dev`, for its experimental tsgo backend, which needs the API of 7.1. Under that name, pnpm links 7.0.2 to it and reports an unmet peer at each install, though the lint never turns that backend on: it takes the `EXPERIMENTAL_backend: 'tsgo'` option of a project service, which the lint does not use. `typescript7` meets no peer, and `pnpm peers check` finds no issue ([#672](https://github.com/AIssoufi/issoufi.fr/issues/672)).
- The tsconfig files do not change. The three that hold files set `strict`, `target`, `module` and `types`, whose defaults 7.0 changes, and the other new defaults, such as `noUncheckedSideEffectImports` on, find nothing to report.
- `semver` goes to 7.8.6 and 6.3.2 in the lockfile, for the moderate advisory [GHSA-rfgr-cjwv-66j6](https://github.com/advisories/GHSA-rfgr-cjwv-66j6) that `pnpm audit` reported on 7.8.5 and 6.3.1, which `typescript-estree` and the `@babel/core` of `eslint-plugin-react-hooks` bring.
- `typescript-eslint` stays at 8.75.0: 8.76.0, published on 2026-12-14, is younger than the 7 days of `minimumReleaseAge`, and declares the same peer range.

## Alternatives considered

- **Waiting for a `typescript-eslint` that accepts 7**: it needs the API of 7.1, still a release candidate, then a release of `typescript-eslint` built on it, maybe months away, during which the type-check would stay on 6.0.
- **`typescript` 7 under its own name**: `typescript-eslint` would import a package without its API, and the lint would fail.
- **The alias `@typescript/native` of the announcement**: the unmet peer above at each install, or a `peerDependencyRules` entry of pnpm to silence it, which would also hide a real mismatch later.
- **TypeScript 7 through `pnpm dlx` in the scripts**: a download outside the lockfile at each run, which neither `minimumReleaseAge` nor `pnpm audit` checks.

## Consequences

Measured on 2026-12-16, with Node.js 26.15.0 and pnpm 12.15.0, in the same worktree, on `04fee78` before and on the branch after: median (min to max) of three runs. `pnpm typecheck` and `pnpm build` start without the build info that `tsc -b` keeps in `node_modules/.tmp`, and `tsc -b --force` ignores it. The builds run at nice 10, through the queue that the agents of the server share. The processor time is the user and system time. The `typecheck` job of the CI is the median of the last five runs of `develop` before the change. The size of `node_modules` is read with `du -sb`, and the JavaScript of `dist/` is gzipped file by file.

| Figure                             | Before (`04fee78`)    | After                 |
| ---------------------------------- | --------------------- | --------------------- |
| Version of `tsc`                   | 6.0.3                 | 7.0.2                 |
| API of `typescript`                | 6.0.3                 | 6.0.3                 |
| `pnpm typecheck`                   | 11.9 s (10.0 to 15.6) | 4.7 s (3.7 to 5.1)    |
| Processor time of `pnpm typecheck` | 19.7 s (17.4 to 21.8) | 6.7 s (6.4 to 6.9)    |
| `tsc -b --force`                   | 11.1 s (10.1 to 11.3) | 2.4 s (2.3 to 3.5)    |
| `tsc --project scripts`            | 2.9 s (2.8 to 4.1)    | 0.4 s (0.4 to 1.1)    |
| `pnpm build`                       | 9.3 s (9.2 to 12.7)   | 5.3 s (5.2 to 5.3)    |
| `typecheck` job in CI, median      | 29 s                  | in the pull request   |
| Clean install                      | 0.60 s (0.58 to 0.62) | 0.76 s (0.68 to 0.79) |
| Packages in the lockfile           | 602                   | 624                   |
| `node_modules`                     | 542.4 MB              | 569.3 MB              |
| `pnpm audit` advisories            | 2 moderate            | 0                     |
| JavaScript of `dist/`, gzip        | 143,292 B             | 143,292 B             |

- The type-check takes about 2.5 times less time and 3 times less processor time; the build, which starts with it, 4 seconds less. Vite strips the types without `tsc`, so the build output keeps the same bytes.
- The lockfile gains `typescript` 7.0.2 with its 20 platform packages, of which an install takes the one of the machine, and `@typescript/typescript6`; `typescript` 6.0.3 stays, for the API. TypeScript 7 takes 30.4 MB of `node_modules`, 27.9 MB of it its binary for Linux x64, and a clean install takes 0.16 s more.
- The advisories go with the update of `semver`, not with TypeScript.
- The project installs two versions of TypeScript: the lint and the tests that import `typescript` read the API of 6.0.3, while the type-check runs on 7.0.2. [#673](https://github.com/AIssoufi/issoufi.fr/issues/673) replaces both aliases with one `typescript` 7 once a release of `typescript-eslint` accepts it.

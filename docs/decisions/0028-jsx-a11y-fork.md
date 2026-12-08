# 0028. Lint the JSX accessibility with the jsx-a11y fork

- Date: 2026-12-08
- Status: Accepted

## Context

[0011](0011-eslint.md) left out `eslint-plugin-jsx-a11y`, the usual rules of accessibility in JSX, since it did not support ESLint 10. On 2026-12-08, its 6.10.2, published on 2024-10-26, is still its latest release, and still declares `eslint` `^3 || … || ^9` as peer dependency, ten months after ESLint 10.0.0 (2026-02-06). Nothing reported a missing `alt`, a click handler on an element that is not interactive, or a role that an element already has, before the browser tests, which check the built pages only, in the states that they reach.

## Decision

In the pull request of [#36](https://github.com/AIssoufi/issoufi.fr/issues/36), `eslint-plugin-jsx-a11y-x` becomes a dev dependency, and its `recommended` config joins the TypeScript block of `eslint.config.js`: `pnpm lint`, the Git hook and the `lint` job of the CI run its rules on the app. It is the fork of `eslint-plugin-jsx-a11y` under the `eslint-community` organization, with the same rules, which accepts ESLint 9 and 10.

- pnpm installs its 0.2.0: 0.2.1, published on 2026-12-02, was younger than the 7 days of `minimumReleaseAge`. 0.2.0 depends on `minimatch` `^10.2.5`, which two moderate advisories of `pnpm audit` cover (GHSA-g3hv-75wg-m249, GHSA-c859-jr93-m5j4): an override of `pnpm-workspace.yaml` gives it the `minimatch` 11.0.10 of ESLint, whose `minimatch` export is the same. 0.2.1 uses `picomatch` instead, so the override goes once the plugin reaches it.
- The rules found one problem: the `role="list"` that `List` gives its `ul`, which `no-redundant-roles` calls redundant. Safari drops the list role of a `ul` without bullets, so the role stays, and the rule allows it on a `ul`, beside its default exception, `role="navigation"` on a `nav`.
- `eslint.config.spec.js` lints snippets with the config of the repository, so that the rules cannot leave it unnoticed: an image without `alt`, a click handler on a `div`, a link without content and a redundant role fail, the role of `List` passes.

The specs keep the JavaScript block, without these rules: their JSX only drives the tests.

## Alternatives considered

- **Wait for `eslint-plugin-jsx-a11y`**: no release since 2024-10-26, and no date for ESLint 10.
- **Install `eslint-plugin-jsx-a11y` against its peer range**: it would run on a version of ESLint that its authors do not test, and pnpm would report the peer dependency on every install.
- **`eslint-plugin-react-a11y`**: accepts ESLint 10, but has rules and options of its own, not those of the original, and 2,738 downloads in the week of 2026-11-30, against 777,877 for the fork, which keeps the rules, their names and their docs (65.9 million for the original).
- **The accessibility rules of Biome**: a second linter beside ESLint, for rules that ESLint can run.

## Consequences

Measured on 2026-12-08, with Node.js 26.14.0 and pnpm 12.26.0, on `222dbfd` before and on the branch after. The elements are counted with the parser of TypeScript in the 45 `.tsx` files of `src/` that are not specs. The time of the rules is the median of three runs of `TIMING=all pnpm exec eslint .`; the clean install, the median of three runs of `pnpm install --frozen-lockfile` with `node_modules` deleted and the store warm, base and branch in turn; the `lint` job of the CI, the median of the last five runs of `develop` before the change.

| Figure                            | Before (`222dbfd`) | After                              |
| --------------------------------- | ------------------ | ---------------------------------- |
| jsx-a11y rules on                 | 0                  | 31, of 34 in `recommended`         |
| Problems found on the first run   |                    | 1, allowed by an option            |
| Time of the jsx-a11y rules, local |                    | 31 ms, of 2.0 s for all            |
| `lint` job in CI, median          | 29 s               | in the pull request                |
| Clean install                     | 0.64 s             | 0.64 s                             |
| Direct dependencies (dev)         | 37 (30)            | 38 (31)                            |
| New packages in the lockfile      |                    | 6                                  |
| `pnpm audit` advisories           | 0                  | 0, 2 moderate without the override |

- The time of a whole `pnpm lint` is not compared: other sessions loaded the machine (a load average of 25 to 55), and five runs of each config, in turn, spread from 3.0 s to 6.7 s before and from 3.6 s to 9.4 s after.
- The rules see the elements written in lowercase only: 14 of the 174 elements of the JSX of the app. The other 160 are components, most of them styled components (`styled.button`), whose element the rules cannot know. Mapping each one in the `components` setting of the plugin would have to follow every new styled component; the axe-core tests of the browser check the rendered elements of all of them.

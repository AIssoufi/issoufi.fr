# 0029. Import styled-components without the value transform of xstyled

- Date: 2026-12-08
- Status: Accepted

## Context

Since [#28](https://github.com/AIssoufi/issoufi.fr/pull/28) ([0010](0010-xstyled-design-tokens.md)), the styles imported `styled`, `css`, `createGlobalStyle` and the rest from `@xstyled/styled-components`, and `theme.spec.jsx` failed on a direct import of `styled-components`. Besides re-exporting styled-components, xstyled reads every declaration of a template through the getters of the theme: `color: accent` becomes the color of the `accent` token, `padding: 16` becomes `16px`. That transform added 5.6 kB gzipped then. Since [#17](https://github.com/AIssoufi/issoufi.fr/pull/17), the styles read every token with the `th` helpers, and `theme.spec.jsx` fails on a raw value, so no template relies on the transform.

[#327](https://github.com/AIssoufi/issoufi.fr/issues/327) had brought the initial load back to 142.1 kB gzip, under its budget of 150.0 kB (`INITIAL_LOAD_BUDGET_GZIP_BYTES`). It kept two measured savings in reserve in [#342](https://github.com/AIssoufi/issoufi.fr/issues/342), to take one up once the margin fell under about 3 kB. On 2026-12-08, `pnpm size` measured 147.4 kB on `develop`: 2.6 kB of margin.

## Decision

[#342](https://github.com/AIssoufi/issoufi.fr/issues/342) takes up the smaller saving. The styles import `{ styled }`, `css`, `createGlobalStyle`, `ThemeProvider` and `ServerStyleSheet` from `styled-components`, and `th` from `@xstyled/system`, which `@xstyled/styled-components` already installed and which becomes a dependency of its own in its place.

- The named export `styled`, not the default one: the render at build time loads the CommonJS build of styled-components in Node.js, whose default export is the whole module, so `styled.a` is `undefined` there. xstyled worked around it itself.
- ESLint refuses `@xstyled/styled-components` and the default import of `styled-components`, each with its reason, and `theme.spec.jsx` fails on an import of `@xstyled/styled-components`.
- The plugin of the build that names the styled components and minifies their templates (`vite/prerender/`) reads the imports of `styled-components`.

The `th` helpers, the theme and its checks do not change.

## Alternatives considered

- **Replace i18next and react-i18next** with about 100 lines of tested code: the other saving of #342, measured there at about 15 kB, from 142.1 kB to about 127 kB. A migration of 31 modules of the app, of the scripts of the CV and of a browser test, which stays in reserve for the next time the margin falls, as the comment of `INITIAL_LOAD_BUDGET_GZIP_BYTES` says.
- **Raise the budget**: #342 keeps it at 150.0 kB.
- **Keep xstyled for its `x` components and props**: the app uses none of them, and loading the package created one `x` component per HTML tag.

## Consequences

Measured on 2026-12-08, with Node.js 26.14.0, in a detached worktree of `develop` and in the branch of #342 rebased on it, both installed with `pnpm install --frozen-lockfile`. Sizes from `pnpm size` after `pnpm build`; the vendor chunk gzipped with the `gzipSync` of Node.js. Build times: the median of three runs of `pnpm build`, the two sides in turn, after deleting `dist/`, `node_modules/.tmp` and `node_modules/.vite`, with their range.

| Figure                   | Before (`74ff3b2`) | After              |
| ------------------------ | ------------------ | ------------------ |
| Initial load, gzip       | 147.4 kB           | 141.5 kB           |
| Margin under the budget  | 2.6 kB             | 8.5 kB             |
| All scripts, gzip        | 148.0 kB           | 142.1 kB           |
| Vendor chunk             | 375,629 bytes      | 361,606 bytes      |
| Vendor chunk, gzip       | 121,009 bytes      | 115,082 bytes      |
| Packages in the lockfile | 544                | 542                |
| Build                    | 3.5 s (3.4 to 4.3) | 3.8 s (3.3 to 3.9) |
| `pnpm audit` advisories  | 0                  | 0                  |

- **No visible change**, checked three ways:
  - Before the change, a throwaway test ran the transform of xstyled on each of the 124 CSS templates of `develop` (706 texts, with the 47 interpolated constants, such as the media queries, merged into them as styled-components does at runtime) and rendered the result with the theme: 72 declarations went through a getter of xstyled, and every template gave back its own text. The same test saw the change of `color: accent`, `padding: 16`, `z-index: raised` and `border-radius: md`.
  - The four prerendered pages keep every CSS rule and every class name. They differ only by markers: the hashes of the scripts, the numbers of the style groups of styled-components, which start at 1 instead of 155 since xstyled no longer creates its 154 `x` components first, and the id of the global style, a hash of its rules, which xstyled wrapped in one more array.
  - The visual tests and `e2e/hydration.e2e.ts` pass (pull request of #342).
- Nothing reads `color: accent` as a token any more: a template that writes a token name as a raw value gives CSS that the browser drops. `theme.spec.jsx` fails on a raw length, color, duration or easing, not on a token name, so the convention of the `th` helpers, as `CLAUDE.md` gives it, is what keeps them out.
- Overrides the import rule of [0010](0010-xstyled-design-tokens.md), whose tokens and `th` helpers stay.

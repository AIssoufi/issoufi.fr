# Conventions

The agents read these rules, one line each, in [`CLAUDE.md`](../CLAUDE.md) when they hold everywhere, and in [`.claude/rules/`](../.claude/rules/) when they hold for some files only.

## Git

- `main` is production, `develop` the integration branch. Both accept pull requests only, but for the daily deploy to `main`.
- One branch per ticket, named after it (`ISF-35`), in its own worktree.
- Its pull request targets `develop` and says `Closes #35`.
- A ticket branch takes the new commits of `develop` with a rebase, never a merge, so that only `develop` and `main` get merge commits.
- Commits follow [Conventional Commits](https://www.conventionalcommits.org/).
  Use `feat` and `fix` only for what a visitor notices: they fill the changelog.
- Every commit names its ticket in a `Refs: ISF-35` footer, which the autolink of the repository turns into a link, so that `git log` and `git blame` lead to the reason for a change.
  Only the commits of release-please and Dependabot, and merge commits, go without it.

## Workflows

- Every `actions/checkout` step of `.github/` sets `persist-credentials: false`: otherwise the checkout keeps the token of its job, or its SSH key, in the git config, where every later step of the job can read it, a third-party action or a package script included.
  Only a checkout whose credentials a later step uses to fetch or push with git keeps them, with `persist-credentials: true` and a comment on that line or right above it that names that step, as the `check` and `promote` jobs of `deploy-production.yml` do.
  The `workflows` job of the CI fails on a checkout that does neither; run `node scripts/ci/check-checkout-credentials.mjs` to check it locally.

## Code

- Code, comments and docs are in English. Only the texts of the site are translated.
- No text that a visitor reads, the CV included, holds an em dash (U+2014): a period takes an en dash, a pause a comma.
  `src/visibleTexts.spec.ts` and `pnpm cv` fail on one.
- Prettier wraps the code at 100 characters but never a comment: ESLint refuses a comment line wider than that.
- One folder per component: `Name.tsx` with its JSDoc, `Name.spec.jsx`, `Name.styled.ts` and `index.ts`. The root `App` has no `index.ts`: the entry points import `App/App.tsx`.
- A sub-component nests in the folder of its parent. A component shared by pages goes in `src/components/`.
- A style file is imported by its own component only.
- A relative import names its file with its extension (`./utils.ts`, `./List/index.ts`): Node.js loads the Vite configs as they are, and resolves no other path. ESLint refuses one without it.
- Props are optional, and a missing one never crashes.
- A meaningful number is a named constant with its unit. A computation is a pure helper, an effect a hook, each with its tests.
- The site has no layers (`domain/`, `application/`, `infra/`) on purpose: it is small and calls no provider ([0034](decisions/0034-leaving-each-provider.md)), so its rules are pure helpers in `utils.ts` files, apart from the display.
- The constants of the CI scripts live in `scripts/ci/constants/`, one module per topic (`build.mjs`, `schedule.mjs`, `workflow-runs.mjs`, `yaml.mjs`…), and their helpers in `scripts/ci/utils/`.
  Those of the Vite configs live in `vite/constants/` (`headers.ts`, `chunks.ts`, `ports.ts`…), and their helpers in `vite/utils/`; a part of the build with a folder of its own keeps its constants there (`vite/preview/constants.ts`).
  A new constant goes into the module of its topic, or into a new module when none fits: no module mixes topics or grows past about 200 lines, which the `modules.spec` of each folder checks.
- Nothing stays that the site does not use: a file that no entry point reaches goes, and so does an export that no other module imports, or it loses its `export`, unless it is a type that its own file uses, such as one that an exported type names.
  `pnpm knip`, which the lint job of the CI runs, lists them with the unused dependencies. Its plugins find the entry points in the configs of Vite, Vitest and Playwright, the scripts of `package.json` and the workflows; [`knip.jsonc`](../knip.jsonc) adds the others, each with its reason.

## Styles

- Styles use styled-components, imported from `styled-components`, and read the tokens with the `th` helpers of `@xstyled/system`. ESLint refuses `@xstyled/styled-components`, whose CSS value transform no style needs and which added 5.9 kB gzip to the initial load ([0029](decisions/0029-styled-components-without-xstyled-transform.md)).
- Every color, length, duration and breakpoint comes from the design tokens of `src/theme`.
  A test fails on a raw value in a style file, so the theme stays the single source of the design.
- Two breakpoints shape the layout: `tablet`, 600 px, and `desktop`, 1200 px, from which the header is the left column of the page.
- Hover effects apply with a mouse only, so that a tap leaves none behind.
- A card that glows under the mouse adds `pointerSpotlight` (`src/theme/spotlight.styled.ts`) to its styles and `onPointerMove={followPointer}` (`src/utils/spotlight.ts`): the glow takes its `::before` and `::after`, and a card that clips what overflows it (`overflow: hidden`) would hide the glow of its border. One that also tilts adds `pointerTilt` (`src/theme/tilt.styled.ts`), which owns its `transition` and keeps the one of the border color in it: a `transition` that the card declares after it would replace the one of the tilt.
- Every control offers a finger a target of 44 px.
- No text is under 12 px.

## Accessibility

- ESLint runs the recommended rules of `eslint-plugin-jsx-a11y-x` on the app ([0028](decisions/0028-jsx-a11y-fork.md)): an image without `alt`, a click handler on an element that is not interactive or a redundant role fails `pnpm lint`. The rules see the elements written in lowercase only, not those of styled components, which the axe-core tests of the browser check.
- Each page has one `<main>` and one `h1`, and its headings skip no level.
- Lists use the shared `List` component: Safari stops reading a list without bullets as a list.
- A link that opens a new tab uses `NewTabLink`, which tells screen readers.
- A text for screen readers only uses `VisuallyHidden`; a decoration drawn with a character is hidden from them.
- A text in another language than the page gets its `lang`.
- Texts reach the WCAG AA contrast. An accent text on the dark background uses `accent-foreground`, never `accent`.
- With reduced motion, nothing moves: `GlobalStyle` makes every transition instant, and a change of size or place that would still jump, such as the smooth scroll to a section, sits in a block of `FULL_MOTION_QUERY`. In forced colors mode, active states stay visible, and so do the icons: that mode keeps the colors of an SVG, so an icon sets no stroke color of its own, and `GlobalStyle` draws its strokes in the text color of the palette of that mode.

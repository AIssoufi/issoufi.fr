---
paths:
  - 'src/**/*.{ts,tsx,jsx}'
---

# Components, markup and logic

- **Folders**: one folder per component: `Name.tsx` (JSDoc on the component and every prop), `Name.spec.jsx` (required, at least a render without props), `Name.styled.ts` when it has styles, `index.ts`. A sub-component nests in the folder of its parent, one shared by siblings sits at the root of their parent, one shared by pages in `src/components/`.
- **Props** are optional, and a missing one never crashes.
- **Rendering**: the build renders every page and the browser hydrates it: what depends on the visitor (storage, today's date, the typed path) reads `useIsHydrated`, and its spec renders it with `renderHydrated` (`src/hydrationTestUtils.tsx`); `e2e/hydration.e2e.ts` catches a mismatch.
- **Links**: every internal link is a `LocalizedLink`, given the path in the default language. Every link that opens a new tab is a `NewTabLink`, named by its content, never by an `aria-label` (ESLint refuses `target="_blank"` elsewhere).
- **Lists**: every list is a `List`, whose role the spec of its component checks (ESLint refuses `<ul>`: Safari drops the list role of a `ul` without bullets).
- **Screen readers**: a text for them only is a `VisuallyHidden`. A decoration drawn with a character is hidden from them: `aria-hidden="true"`, or `content: '›' / ''` after a plain `content: '›'`.
- **Language**: a text in another language than the page gets its `lang`, as the `titleLanguage` of a job of `experiences.json` gives it.
- **Icons**: an icon sets no stroke on its paths, which would beat the `currentColor` that `GlobalStyle` gives it in forced colors mode, since that mode keeps the colors of an SVG.
- **Motion**: what moves in JavaScript reads `REDUCED_MOTION_QUERY` with `useMediaQuery` and stands still.
- **Logic**: a magic number is a named constant with its unit, in a `constants.ts` next to its users; a computation is a pure helper in `utils.ts`, an effect a hook in `hooks/useThing/`, each with its tests.

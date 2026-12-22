---
paths:
  - 'src/**/*.styled.ts'
  - 'src/theme/**'
---

# Styles

## Imports and tokens

- Import `styled`, `css`, `keyframes`… from `styled-components` and `th` from `@xstyled/system`, never `@xstyled/styled-components` (ESLint), whose value transform costs 5.9 kB gzip of the initial load: this rule wins over the global `styled-design-tokens` skill.
- A `Name.styled.ts` is imported by its own component only (ESLint): shared styles go in a lowercase module at the root of the parent (`cards.styled.ts`), or in a component of `src/components/`.
- A `*.styled.ts` or `GlobalStyle.ts` writes no raw length, color, duration, easing, z-index, font weight or line height (`theme.spec.jsx` fails): read a token with `th` (`th.color('accent-a55')`, `th.space(-8)`, `th('screens.tablet')`, and `th('screenHeights.short')` for a height, since xstyled reads `screens` as widths). Zero, percentages, viewport units, angles and unitless numbers may stay raw.
- Search the tokens first: a new value goes into a primitive scale of `src/theme/tokens.ts`, which `theme.ts` only reads.
- `keyframes` read the `theme` object, and a value shared with JavaScript is a named constant interpolated with its unit.
- The `@font-face` rules stay out of `GlobalStyle` and styled-components: Chrome reloads the fonts for each rule it adds.

## Design rules

- No font size under 12 px (`MIN_FONT_SIZE_PX`).
- Every `:hover` sits inside `@media ${HOVER_POINTER_QUERY}`, and a control under 44 px gets `fingerTarget` (`src/theme/targets.styled.ts`).
- An accent text or icon on the dark background reads `accent-foreground`, never `accent`.
- A state that only a background or a shadow shows gets a system color in forced colors mode (`forced-active`, `forced-icon`).
- With reduced motion, `GlobalStyle` only makes a CSS transition instant: a change of size or place in CSS, such as a hover scale, sits in a block of `FULL_MOTION_QUERY`.

import { th } from '@xstyled/system';
import { createGlobalStyle } from 'styled-components';

import {
  FORCED_COLORS_QUERY,
  FULL_MOTION_QUERY,
  HOVER_POINTER_QUERY,
  REDUCED_MOTION_QUERY,
} from './constants.ts';

/**
 * Base styles of the document (box sizing, body, links, buttons, lists, icons), built from the
 * tokens. Every element is sized with `border-box`, so a width includes its padding and border.
 * Buttons draw their text in the font of their parent, as links do, and show the pointer cursor
 * under a pointer that hovers only ({@link HOVER_POINTER_QUERY}). A link to a section scrolls
 * smoothly to it, unless the visitor asked to reduce motion ({@link FULL_MOTION_QUERY}). Icons draw
 * their strokes in the foreground color, and in the text color of their element in forced colors
 * mode ({@link FORCED_COLORS_QUERY}). With reduced motion ({@link REDUCED_MOTION_QUERY}),
 * animations and transitions are instant.
 */
export const GlobalStyle = createGlobalStyle`
  *,
  *::before,
  *::after {
    box-sizing: border-box;
  }

  body {
    margin: 0;
    font-family: ${th.font('body')};
    -webkit-font-smoothing: antialiased;
    -moz-osx-font-smoothing: grayscale;
    background-color: ${th.color('background')};
    color: ${th.color('foreground')};
    font-size: ${th.fontSize(16)};
    font-weight: ${th.fontWeight('regular')};
    line-height: ${th.lineHeight(160)};
  }

  /* The links of the section menu and the fragment of a shared URL scroll to their section
     smoothly, which a visitor who asked to reduce motion never sees */
  @media ${FULL_MOTION_QUERY} {
    html {
      scroll-behavior: smooth;
    }
  }

  code {
    font-family: ${th.font('mono')};
  }

  /* Spreads the words of a heading evenly over its lines, and keeps a paragraph from ending on a
     word alone, so that no line holds a single word where the text can avoid it */
  h1,
  h2,
  h3,
  h4,
  h5,
  h6 {
    text-wrap: balance;
  }

  p {
    text-wrap: pretty;
  }

  /* Without bullets, Safari no longer exposes a ul as a list: render lists with List
     (src/components/List), which gives them back their role */
  ul {
    margin: 0;
    padding: 0;
    list-style: none;
  }

  /* The style of the browser gives a button the system font of its controls, rather than the font
     of its parent */
  button {
    font-family: inherit;
    color: inherit;
    transition-property: color, border-color, background-color;
    transition-duration: ${th.duration('base')};
  }

  @media ${HOVER_POINTER_QUERY} {
    button:hover {
      cursor: pointer;
    }
  }

  /* Links lighten their border or their fill under a pointer that hovers, each in its own styles */
  a {
    color: ${th.color('foreground')};
    text-decoration: none;
    transition-property: color, border-color, background-color;
    transition-duration: ${th.duration('base')};
  }

  svg {
    stroke: ${th.color('foreground')};
    transition-property: stroke;
    transition-duration: ${th.duration('base')};
  }

  /* Forced colors mode keeps the colors of an SVG, whose white strokes would vanish on the light
     background of a light contrast theme: they take the text color of its palette instead. An icon
     sets no stroke on its paths, which would win over both rules */
  @media ${FORCED_COLORS_QUERY} {
    svg {
      stroke: currentColor;
    }
  }

  /* The heading of a page takes the focus after a navigation, but cannot be activated: a focus
     ring would make it look like a control. Keep the selector in line with PAGE_HEADING_SELECTOR
     and SCRIPT_ONLY_TAB_INDEX (src/App/constants.ts); App.spec.jsx checks it */
  h1[tabindex='-1']:focus {
    outline: none;
  }

  /* A section takes the focus after a link of the menu leads to it from another page, for the same
     reason (see focusFragmentTarget, src/App/utils.ts) */
  section[tabindex='-1']:focus {
    outline: none;
  }

  /* With reduced motion, every animation plays once and jumps to its end, at once, and every
     transition is instant and starts at once: content that slides in shows right away, a change in
     several steps, such as the burger icon turning into a cross, shows whole, and nothing loops.
     Important, so that it also wins over the styles of the components and the inline styles of the
     hooks */
  @media ${REDUCED_MOTION_QUERY} {
    *,
    *::before,
    *::after {
      animation-duration: ${th.duration('instant')} !important;
      animation-delay: 0s !important;
      animation-iteration-count: 1 !important;
      transition-duration: ${th.duration('instant')} !important;
      transition-delay: 0s !important;
    }
  }
`;

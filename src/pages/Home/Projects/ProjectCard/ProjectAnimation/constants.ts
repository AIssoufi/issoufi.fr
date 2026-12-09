/**
 * How long a card stays on the screen before its animation downloads, in milliseconds. A smooth
 * scroll of the navigation keeps a card it passes over on the screen 550 ms at most, as measured in
 * Chromium and WebKit from 390 to 1440 px: a jump to another section downloads none of the
 * animations it passes over.
 */
export const ANIMATION_LOAD_DELAY_MS = 750;

/** Any white space character, which would split the URL of a `srcset` in two. */
export const WHITE_SPACE_PATTERN = /\s/;

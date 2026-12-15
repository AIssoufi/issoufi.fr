/**
 * Length of one blink of the dot of the logo, in milliseconds: lit, then off, as the cursor of a
 * terminal.
 */
export const LOGO_BLINK_CYCLE_MS = 1100;

/**
 * Number of blinks of the dot of the logo once the page has loaded, after which it stays lit:
 * 4.4 s of motion with {@link LOGO_BLINK_CYCLE_MS}, under the 5 s after which a motion needs a
 * control that stops it (WCAG 2.2.2, "Pause, Stop, Hide").
 */
export const LOGO_BLINK_COUNT = 4;

/** Share of each blink during which the dot of the logo is lit, in percent: off for the rest. */
export const LOGO_DOT_LIT_PERCENT = 55;

/**
 * Longest motion that starts by itself and needs no control to stop it, in milliseconds: past
 * 5 s, WCAG 2.2.2 "Pause, Stop, Hide" (level A) asks for one. The blinks of the logo end before.
 */
export const MAX_MOTION_WITHOUT_PAUSE_MS = 5000;

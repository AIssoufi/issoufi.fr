import { theme } from '../../theme/theme.ts';
import type { FieldColors, FieldState } from './types.ts';

/** Distance between two dots of the grid, in CSS pixels, across and down. */
export const GRID_SPACING_PX = 26;

/** Radius of a dot at the edge of the area that the pointer lights, in CSS pixels. */
export const DOT_RADIUS_PX = 0.9;

/** Radius that a dot gains under the pointer, or on the ring of a ripple, in CSS pixels. */
export const DOT_GROWTH_PX = 1.3;

/** Brightness under which a dot is not drawn: no eye would see it on the dark background. */
export const MIN_DRAWN_INTENSITY = 0.01;

/**
 * Power of the brightness of a dot that gives the opacity of its accent: a dot turns lime near the
 * center of the lit area only, and stays a dim gray towards its edge.
 */
export const LIT_DOT_EXPONENT = 3;

/** Radius of the area of dots that the pointer lights, in CSS pixels. */
export const REVEAL_RADIUS_PX = 220;

/**
 * Distance by which the pointer pushes the dots near it away, at most, in CSS pixels: the grid
 * bends around it like through a lens.
 */
export const PUSH_DISTANCE_PX = 12;

/** Radius of the soft glow of the accent around the pointer, in CSS pixels. */
export const GLOW_RADIUS_PX = 420;

/**
 * Time constant of the center of the field, in milliseconds: it covers 63 % of its way to the
 * pointer in that time, so it trails a pointer that moves fast, then catches up.
 */
export const POINTER_TIME_CONSTANT_MS = 90;

/**
 * Time constant of the fading in and out of the field, in milliseconds, as the pointer comes and
 * goes.
 */
export const FADE_TIME_CONSTANT_MS = 160;

/** Speed of the ring of a ripple, in CSS pixels per millisecond: 900 px a second. */
export const RIPPLE_SPEED_PX_PER_MS = 0.9;

/** Time that a ripple lasts, in milliseconds, fading as it spreads. */
export const RIPPLE_DURATION_MS = 1100;

/** Half width of the ring of a ripple, in CSS pixels, where its effect falls to about a third. */
export const RIPPLE_WIDTH_PX = 30;

/** Distance by which the ring of a ripple pushes the dots outward, at most, in CSS pixels. */
export const RIPPLE_PUSH_PX = 9;

/** Most ripples spreading at once: a click beyond them drops the oldest one. */
export const MAX_RIPPLES = 4;

/**
 * Distance, in CSS pixels, from which the center of the field counts as on the pointer, and
 * difference of strength under which the field counts as faded in or out: the field then stops
 * drawing until the pointer moves again.
 */
export const SETTLED_DISTANCE_PX = 0.3;
export const SETTLED_STRENGTH = 0.002;

/**
 * Largest ratio of device pixels to CSS pixels of the canvas: a sharper canvas on a denser screen
 * would cost more to draw than the eye would see on dots this small.
 */
export const MAX_PIXEL_RATIO = 2;

/** Angle of a whole circle, in radians: the arc of a dot. */
export const FULL_CIRCLE_RAD = 2 * Math.PI;

/** State of the field before the pointer enters the page: nothing to draw. */
export const INITIAL_FIELD_STATE: FieldState = {
  center: null,
  pointer: null,
  strength: 0,
  isPointerInside: false,
  ripples: [],
};

/** Colors of the field, from the theme. */
export const FIELD_COLORS: FieldColors = {
  dot: theme.colors['foreground-muted'],
  litDot: theme.colors.accent,
  glow: theme.colors['accent-a6'],
  glowEdge: theme.colors['accent-a0'],
};

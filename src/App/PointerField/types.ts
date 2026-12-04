/** Point of the screen, in CSS pixels from the top left corner of the viewport. */
export interface FieldPoint {
  x: number;
  y: number;
}

/** Size of the canvas of the field, in CSS pixels. */
export interface FieldSize {
  width: number;
  height: number;
}

/** Ripple that a click sends through the dots of the field. */
export interface Ripple extends FieldPoint {
  /** Time of the click, in milliseconds, on the clock of `performance.now()`. */
  startTime: number;
}

/** What the field draws at a time, which each frame moves on. */
export interface FieldState {
  /**
   * Center of the lit area: the pointer, which it follows with a short delay. `null` before the
   * pointer enters the page.
   */
  center: FieldPoint | null;
  /** Last point of the pointer on the page, which `center` moves to. `null` before it enters. */
  pointer: FieldPoint | null;
  /** How much the field shows, from 0, nothing, to 1, while the pointer is on the page. */
  strength: number;
  /** Whether the pointer is on the page: the field fades in while it is, and out once it leaves. */
  isPointerInside: boolean;
  /** Ripples still spreading, oldest first. */
  ripples: readonly Ripple[];
}

/** Dot of the grid as the field draws it at a time. */
export interface FieldDot extends FieldPoint {
  /** Brightness of the dot, from 0, hidden, to 1, under the pointer or on the ring of a ripple. */
  intensity: number;
}

/** Colors of the field, as a canvas reads them. */
export interface FieldColors {
  /** Dim dot at the edge of the lit area. */
  dot: string;
  /** Accent of a dot near the center of the lit area, over its dim color. */
  litDot: string;
  /** Center of the glow around the pointer. */
  glow: string;
  /** Edge of the glow: the same color, transparent, which a canvas blends without darkening. */
  glowEdge: string;
}

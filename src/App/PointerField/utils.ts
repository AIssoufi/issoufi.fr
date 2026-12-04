import {
  DOT_GROWTH_PX,
  DOT_RADIUS_PX,
  FADE_TIME_CONSTANT_MS,
  FULL_CIRCLE_RAD,
  GLOW_RADIUS_PX,
  LIT_DOT_EXPONENT,
  MAX_PIXEL_RATIO,
  MAX_RIPPLES,
  MIN_DRAWN_INTENSITY,
  POINTER_TIME_CONSTANT_MS,
  PUSH_DISTANCE_PX,
  REVEAL_RADIUS_PX,
  RIPPLE_DURATION_MS,
  RIPPLE_PUSH_PX,
  RIPPLE_SPEED_PX_PER_MS,
  RIPPLE_WIDTH_PX,
  SETTLED_DISTANCE_PX,
  SETTLED_STRENGTH,
} from './constants.ts';
import type { FieldColors, FieldDot, FieldPoint, FieldSize, FieldState, Ripple } from './types.ts';

/** Tells whether a value is a number that a computation can use: not `NaN` nor infinite. */
const isFiniteNumber = (value: unknown): value is number =>
  typeof value === 'number' && Number.isFinite(value);

/** Tells whether a value is a point with finite coordinates. */
const isFieldPoint = (point: unknown): point is FieldPoint =>
  typeof point === 'object' &&
  point !== null &&
  isFiniteNumber((point as FieldPoint).x) &&
  isFiniteNumber((point as FieldPoint).y);

/** Parameters of {@link listGridPoints}. */
interface ListGridPointsParams {
  /** Size of the canvas, in CSS pixels. */
  size?: FieldSize;
  /** Distance between two dots, across and down, in CSS pixels. */
  spacing?: number;
}

/**
 * Lists the dots of a grid that covers a canvas, centered on it, so that the margins of its sides
 * match.
 *
 * @returns The points of the dots, row by row, or none for a size or a spacing that is not a
 * positive number.
 *
 * @example
 * listGridPoints({ size: { width: 60, height: 30 }, spacing: 26 });
 * // [{ x: 4, y: 2 }, { x: 30, y: 2 }, { x: 56, y: 2 }, { x: 4, y: 28 }, { x: 30, y: 28 }, …]
 */
export const listGridPoints = ({ size, spacing }: ListGridPointsParams = {}): FieldPoint[] => {
  const width = size?.width;
  const height = size?.height;
  const hasArea = isFiniteNumber(width) && width > 0 && isFiniteNumber(height) && height > 0;
  const hasSpacing = isFiniteNumber(spacing) && spacing > 0;
  if (!hasArea || !hasSpacing) return [];

  const marginX = (width % spacing) / 2;
  const marginY = (height % spacing) / 2;
  const points: FieldPoint[] = [];
  for (let y = marginY; y <= height; y += spacing) {
    for (let x = marginX; x <= width; x += spacing) points.push({ x, y });
  }
  return points;
};

/**
 * Gives the ratio of device pixels to CSS pixels of the canvas: the one of the screen, up to
 * `MAX_PIXEL_RATIO`.
 *
 * @param devicePixelRatio - `window.devicePixelRatio`, 2 on a Retina screen.
 * @returns The ratio, or 1 for a value that is not a positive number.
 *
 * @example
 * getCanvasPixelRatio(3); // 2
 */
export const getCanvasPixelRatio = (devicePixelRatio?: unknown): number => {
  const isValidRatio = isFiniteNumber(devicePixelRatio) && devicePixelRatio > 0;
  return isValidRatio ? Math.min(devicePixelRatio, MAX_PIXEL_RATIO) : 1;
};

/** Parameters of {@link easeTowards}. */
interface EaseTowardsParams {
  /** Value now. */
  value: number;
  /** Value that it moves to. */
  target: number;
  /** Time since the last step, in milliseconds. */
  elapsedMs: number;
  /** Time in which it covers 63 % of its way, in milliseconds: 0 reaches the target at once. */
  timeConstantMs: number;
}

/**
 * Moves a value towards its target over a time, fast while it is far, then slower: the same
 * curve whatever the number of frames in that time.
 *
 * @returns The value after that time: the target itself for a time constant that is not
 * positive, or a value that is not a finite number.
 *
 * @example
 * easeTowards({ value: 0, target: 100, elapsedMs: 90, timeConstantMs: 90 }); // 63.2…
 */
export const easeTowards = ({ value, target, elapsedMs, timeConstantMs }: EaseTowardsParams) => {
  const canEase =
    isFiniteNumber(value) &&
    isFiniteNumber(elapsedMs) &&
    elapsedMs >= 0 &&
    isFiniteNumber(timeConstantMs) &&
    timeConstantMs > 0;
  if (!canEase) return target;

  return value + (target - value) * (1 - Math.exp(-elapsedMs / timeConstantMs));
};

/** Parameters of {@link getPointerInfluence}. */
interface GetPointerInfluenceParams {
  /** Distance between a dot and the center of the field, in CSS pixels. */
  distance: number;
  /** Radius of the lit area, in CSS pixels. */
  radius?: number;
}

/**
 * Gives how much the pointer lights and pushes a dot: fully on its center, fading smoothly to
 * nothing at the edge of the lit area.
 *
 * @returns A share from 0 to 1, or 0 for a distance or a radius that is not a valid number.
 *
 * @example
 * getPointerInfluence({ distance: 110, radius: 220 }); // 0.5625
 */
export const getPointerInfluence = ({
  distance,
  radius = REVEAL_RADIUS_PX,
}: GetPointerInfluenceParams): number => {
  const isInside =
    isFiniteNumber(distance) && distance >= 0 && isFiniteNumber(radius) && distance < radius;
  if (!isInside) return 0;

  const share = distance / radius;
  return (1 - share * share) ** 2;
};

/** Parameters of {@link getRippleInfluence}. */
interface GetRippleInfluenceParams {
  /** Distance between a dot and the point of the click, in CSS pixels. */
  distance: number;
  /** Time since the click, in milliseconds. */
  age: number;
}

/**
 * Gives how much a ripple lights and pushes a dot: fully on its ring, which spreads from the
 * point of the click, less with the distance to the ring and as the ripple fades.
 *
 * @returns A share from 0 to 1, or 0 once the ripple has faded, or for a value that is not valid.
 *
 * @example
 * getRippleInfluence({ distance: 90, age: 100 }); // 0.909…, on the ring a tenth of a second in
 */
export const getRippleInfluence = ({ distance, age }: GetRippleInfluenceParams): number => {
  const isSpreading =
    isFiniteNumber(distance) &&
    distance >= 0 &&
    isFiniteNumber(age) &&
    age >= 0 &&
    age < RIPPLE_DURATION_MS;
  if (!isSpreading) return 0;

  const ringOffset = (distance - age * RIPPLE_SPEED_PX_PER_MS) / RIPPLE_WIDTH_PX;
  const fade = 1 - age / RIPPLE_DURATION_MS;
  return Math.exp(-ringOffset * ringOffset) * fade;
};

/** Parameters of {@link getFieldDot}. */
interface GetFieldDotParams {
  /** Point of the dot on the grid. */
  point: FieldPoint;
  /** State of the field. */
  state: FieldState;
  /** Time of the frame, in milliseconds, on the clock of the ripples. */
  now: number;
  /** Whether the dots stay in place, for a visitor who asked to reduce motion. */
  isStill?: boolean;
}

/**
 * Gives where a dot of the grid is drawn, and how bright: lit and pushed away by the pointer near
 * it, and by the ring of each ripple that crosses it. A still field only lights its dots.
 *
 * @returns The dot, at its place on the grid and with no brightness when nothing reaches it.
 *
 * @example
 * const state = { ...INITIAL_FIELD_STATE, center: { x: 100, y: 100 }, strength: 1 };
 * getFieldDot({ point: { x: 120, y: 100 }, state, now: 0 });
 * // { x: 131.8…, y: 100, intensity: 0.98… }
 */
export const getFieldDot = ({
  point,
  state,
  now,
  isStill = false,
}: GetFieldDotParams): FieldDot => {
  let intensity = 0;
  let offsetX = 0;
  let offsetY = 0;

  /** Adds the light and the push of a source, away from its point. */
  const addInfluence = ({
    source,
    influence,
    push,
  }: {
    source: FieldPoint;
    influence: number;
    push: number;
  }) => {
    if (influence <= 0) return;

    intensity += influence;
    const deltaX = point.x - source.x;
    const deltaY = point.y - source.y;
    const distance = Math.hypot(deltaX, deltaY);
    if (isStill || distance === 0) return;

    offsetX += (deltaX / distance) * influence * push;
    offsetY += (deltaY / distance) * influence * push;
  };

  const { center } = state;
  if (isFieldPoint(center) && state.strength > 0) {
    const distance = Math.hypot(point.x - center.x, point.y - center.y);
    const influence = getPointerInfluence({ distance }) * state.strength;
    addInfluence({ source: center, influence, push: PUSH_DISTANCE_PX });
  }

  for (const ripple of state.ripples) {
    const distance = Math.hypot(point.x - ripple.x, point.y - ripple.y);
    const influence = getRippleInfluence({ distance, age: now - ripple.startTime });
    addInfluence({ source: ripple, influence, push: RIPPLE_PUSH_PX });
  }

  return { x: point.x + offsetX, y: point.y + offsetY, intensity: Math.min(intensity, 1) };
};

/** Parameters of {@link advanceFieldState}. */
interface AdvanceFieldStateParams {
  /** State of the last frame. */
  state: FieldState;
  /** Time of the frame, in milliseconds, on the clock of the ripples. */
  now: number;
  /** Time since the last frame, in milliseconds. */
  elapsedMs: number;
  /** Whether the field follows the pointer at once, for a visitor who asked to reduce motion. */
  isStill?: boolean;
}

/**
 * Moves the field on by a frame: its center towards the pointer, its strength towards 1 while the
 * pointer is on the page or 0 once it left, and the ripples that faded out of it.
 *
 * @returns The state of the new frame. A still field reaches its targets at once.
 *
 * @example
 * advanceFieldState({ state, now: 1000, elapsedMs: 16 });
 */
export const advanceFieldState = ({
  state,
  now,
  elapsedMs,
  isStill = false,
}: AdvanceFieldStateParams): FieldState => {
  const pointerTimeConstantMs = isStill ? 0 : POINTER_TIME_CONSTANT_MS;
  const fadeTimeConstantMs = isStill ? 0 : FADE_TIME_CONSTANT_MS;
  const { center, pointer } = state;
  const nextCenter =
    isFieldPoint(center) && isFieldPoint(pointer)
      ? {
          x: easeTowards({
            value: center.x,
            target: pointer.x,
            elapsedMs,
            timeConstantMs: pointerTimeConstantMs,
          }),
          y: easeTowards({
            value: center.y,
            target: pointer.y,
            elapsedMs,
            timeConstantMs: pointerTimeConstantMs,
          }),
        }
      : pointer;

  return {
    ...state,
    center: nextCenter,
    strength: easeTowards({
      value: state.strength,
      target: state.isPointerInside ? 1 : 0,
      elapsedMs,
      timeConstantMs: fadeTimeConstantMs,
    }),
    ripples: state.ripples.filter(({ startTime }) => now - startTime < RIPPLE_DURATION_MS),
  };
};

/**
 * Tells whether the field has nothing left to animate: no ripple, its center on the pointer and
 * its strength faded in or out. It then stops drawing until the pointer moves again.
 *
 * @example
 * isFieldSettled({ ...state, ripples: [] }); // true once the center reached the pointer
 */
export const isFieldSettled = (state: FieldState): boolean => {
  const targetStrength = state.isPointerInside ? 1 : 0;
  const isStrengthSettled = Math.abs(state.strength - targetStrength) < SETTLED_STRENGTH;
  const { center, pointer } = state;
  const isCenterOnPointer =
    !isFieldPoint(center) ||
    !isFieldPoint(pointer) ||
    Math.hypot(pointer.x - center.x, pointer.y - center.y) < SETTLED_DISTANCE_PX;

  return state.ripples.length === 0 && isStrengthSettled && isCenterOnPointer;
};

/** Parameters of {@link movePointer}. */
interface MovePointerParams {
  /** State of the field. */
  state: FieldState;
  /** New point of the pointer on the screen. */
  pointer: FieldPoint;
}

/**
 * Records a move of the pointer on the page, which the center of the field then follows. A field
 * that shows nothing yet, before the first move or once faded out, starts on the pointer, rather
 * than slide to it from where the pointer left the page.
 *
 * @returns The state with the new pointer, or as it was for a point that is not valid.
 *
 * @example
 * movePointer({ state: INITIAL_FIELD_STATE, pointer: { x: 200, y: 300 } });
 * // { center: { x: 200, y: 300 }, pointer: { x: 200, y: 300 }, isPointerInside: true, … }
 */
export const movePointer = ({ state, pointer }: MovePointerParams): FieldState => {
  if (!isFieldPoint(pointer)) return state;

  const isHidden = state.strength < SETTLED_STRENGTH;
  const center = isHidden || !isFieldPoint(state.center) ? pointer : state.center;
  return { ...state, center, pointer, isPointerInside: true };
};

/** Parameters of {@link addRipple}. */
interface AddRippleParams {
  /** State of the field. */
  state: FieldState;
  /** Ripple of a new click. */
  ripple: Ripple;
}

/**
 * Sends a ripple through the field, from the point of a click, dropping the oldest one beyond
 * `MAX_RIPPLES`.
 *
 * @returns The state with the new ripple last, or as it was for a ripple without a valid point
 * or time.
 *
 * @example
 * addRipple({ state, ripple: { x: 200, y: 300, startTime: 1000 } });
 */
export const addRipple = ({ state, ripple }: AddRippleParams): FieldState => {
  const isValidRipple = isFieldPoint(ripple) && isFiniteNumber(ripple.startTime);
  if (!isValidRipple) return state;

  return { ...state, ripples: [...state.ripples, ripple].slice(-MAX_RIPPLES) };
};

/** Parameters of {@link drawPointerField}. */
interface DrawPointerFieldParams {
  /** Context of the canvas, scaled to CSS pixels. */
  context: CanvasRenderingContext2D;
  /** Size of the canvas, in CSS pixels. */
  size: FieldSize;
  /** Dots of the grid. */
  points: readonly FieldPoint[];
  /** State of the field. */
  state: FieldState;
  /** Time of the frame, in milliseconds, on the clock of the ripples. */
  now: number;
  /** Colors of the field. */
  colors: FieldColors;
  /** Whether the dots stay in place, for a visitor who asked to reduce motion. */
  isStill?: boolean;
}

/**
 * Draws a frame of the field: the glow around its center, then each dot that the pointer or a
 * ripple reaches, a dim gray that turns to the accent near the center, and grows with its
 * brightness. A dot that nothing reaches is not drawn, so the grid only shows around the pointer.
 *
 * @example
 * drawPointerField({ context, size, points, state, now, colors: FIELD_COLORS });
 */
export const drawPointerField = ({
  context,
  size,
  points,
  state,
  now,
  colors,
  isStill = false,
}: DrawPointerFieldParams): void => {
  context.globalAlpha = 1;
  context.clearRect(0, 0, size.width, size.height);

  const { center } = state;
  if (isFieldPoint(center) && state.strength > 0) {
    const glow = context.createRadialGradient(
      center.x,
      center.y,
      0,
      center.x,
      center.y,
      GLOW_RADIUS_PX,
    );
    glow.addColorStop(0, colors.glow);
    glow.addColorStop(1, colors.glowEdge);
    context.globalAlpha = state.strength;
    context.fillStyle = glow;
    context.fillRect(
      center.x - GLOW_RADIUS_PX,
      center.y - GLOW_RADIUS_PX,
      2 * GLOW_RADIUS_PX,
      2 * GLOW_RADIUS_PX,
    );
  }

  for (const point of points) {
    const dot = getFieldDot({ point, state, now, isStill });
    if (dot.intensity < MIN_DRAWN_INTENSITY) continue;

    const radius = DOT_RADIUS_PX + dot.intensity * DOT_GROWTH_PX;
    const fills = [
      { color: colors.dot, opacity: dot.intensity },
      { color: colors.litDot, opacity: dot.intensity ** LIT_DOT_EXPONENT },
    ];
    for (const { color, opacity } of fills) {
      context.globalAlpha = opacity;
      context.fillStyle = color;
      context.beginPath();
      context.arc(dot.x, dot.y, radius, 0, FULL_CIRCLE_RAD);
      context.fill();
    }
  }

  context.globalAlpha = 1;
};

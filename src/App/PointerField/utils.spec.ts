import { createFakeCanvasContext } from './canvasTestUtils.ts';
import {
  DOT_GROWTH_PX,
  DOT_RADIUS_PX,
  FADE_TIME_CONSTANT_MS,
  FIELD_COLORS,
  GLOW_RADIUS_PX,
  INITIAL_FIELD_STATE,
  LIT_DOT_EXPONENT,
  MAX_PIXEL_RATIO,
  MAX_RIPPLES,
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
import type { FieldPoint, FieldState, Ripple } from './types.ts';
import {
  addRipple,
  advanceFieldState,
  drawPointerField,
  easeTowards,
  getCanvasPixelRatio,
  getFieldDot,
  getPointerInfluence,
  getRippleInfluence,
  isFieldSettled,
  listGridPoints,
  movePointer,
} from './utils.ts';

/** Share of its way that an eased value covers in one time constant: 1 - 1/e. */
const ONE_TIME_CONSTANT_SHARE = 1 - Math.exp(-1);

const CENTER: FieldPoint = { x: 100, y: 100 };

/** The field fully shown around `CENTER`, with the pointer on it. */
const LIT_STATE: FieldState = {
  ...INITIAL_FIELD_STATE,
  center: CENTER,
  pointer: CENTER,
  strength: 1,
  isPointerInside: true,
};

/** A ripple sent from the origin at time 0, and the time and distance of its ring then. */
const RIPPLE: Ripple = { x: 0, y: 0, startTime: 0 };
const RIPPLE_AGE_MS = 100;
const RING_DISTANCE_PX = RIPPLE_AGE_MS * RIPPLE_SPEED_PX_PER_MS;
const RIPPLE_FADE = 1 - RIPPLE_AGE_MS / RIPPLE_DURATION_MS;

describe('listGridPoints', () => {
  it('centers the grid on the canvas, with even margins on its sides', () => {
    expect(listGridPoints({ size: { width: 60, height: 30 }, spacing: 26 })).toEqual([
      { x: 4, y: 2 },
      { x: 30, y: 2 },
      { x: 56, y: 2 },
      { x: 4, y: 28 },
      { x: 30, y: 28 },
      { x: 56, y: 28 },
    ]);
  });

  it('puts dots on the edges of a canvas that the spacing divides', () => {
    expect(listGridPoints({ size: { width: 52, height: 26 }, spacing: 26 })).toEqual([
      { x: 0, y: 0 },
      { x: 26, y: 0 },
      { x: 52, y: 0 },
      { x: 0, y: 26 },
      { x: 26, y: 26 },
      { x: 52, y: 26 },
    ]);
  });

  it('gives one dot, in the middle, to a canvas smaller than the spacing', () => {
    expect(listGridPoints({ size: { width: 10, height: 20 }, spacing: 26 })).toEqual([
      { x: 5, y: 10 },
    ]);
  });

  it.each([
    ['no parameters', undefined],
    ['no size', { spacing: 26 }],
    ['no spacing', { size: { width: 60, height: 30 } }],
    ['an empty canvas', { size: { width: 0, height: 30 }, spacing: 26 }],
    ['a negative height', { size: { width: 60, height: -30 }, spacing: 26 }],
    ['a width that is not a number', { size: { width: Number.NaN, height: 30 }, spacing: 26 }],
    ['an infinite height', { size: { width: 60, height: Infinity }, spacing: 26 }],
    ['a spacing of zero', { size: { width: 60, height: 30 }, spacing: 0 }],
    ['a negative spacing', { size: { width: 60, height: 30 }, spacing: -26 }],
    ['an infinite spacing', { size: { width: 60, height: 30 }, spacing: Infinity }],
    ['a spacing that is a string', { size: { width: 60, height: 30 }, spacing: '26' }],
  ])('lists no dot for %s', (_, params) => {
    expect(listGridPoints(params as Parameters<typeof listGridPoints>[0])).toEqual([]);
  });
});

describe('getCanvasPixelRatio', () => {
  it.each([
    [1, 1],
    [1.5, 1.5],
    [MAX_PIXEL_RATIO, MAX_PIXEL_RATIO],
    [3, MAX_PIXEL_RATIO],
  ])('gives %s for a screen ratio of %s', (devicePixelRatio, ratio) => {
    expect(getCanvasPixelRatio(devicePixelRatio)).toBe(ratio);
  });

  it.each([undefined, null, 0, -2, Number.NaN, Infinity, '2'])('gives 1 for %s', value => {
    expect(getCanvasPixelRatio(value)).toBe(1);
  });
});

describe('easeTowards', () => {
  it('covers 63 % of the way in one time constant', () => {
    expect(easeTowards({ value: 0, target: 100, elapsedMs: 90, timeConstantMs: 90 })).toBeCloseTo(
      100 * ONE_TIME_CONSTANT_SHARE,
    );
  });

  it('moves backwards to a smaller target', () => {
    expect(easeTowards({ value: 1, target: 0, elapsedMs: 160, timeConstantMs: 160 })).toBeCloseTo(
      1 - ONE_TIME_CONSTANT_SHARE,
    );
  });

  it('follows the same curve whatever the number of frames', () => {
    const halfway = easeTowards({ value: 0, target: 100, elapsedMs: 45, timeConstantMs: 90 });

    expect(
      easeTowards({ value: halfway, target: 100, elapsedMs: 45, timeConstantMs: 90 }),
    ).toBeCloseTo(easeTowards({ value: 0, target: 100, elapsedMs: 90, timeConstantMs: 90 }));
  });

  it('stays in place when no time passed', () => {
    expect(easeTowards({ value: 20, target: 100, elapsedMs: 0, timeConstantMs: 90 })).toBe(20);
  });

  it.each([
    ['a time constant of zero', { value: 0, elapsedMs: 16, timeConstantMs: 0 }],
    ['a negative time constant', { value: 0, elapsedMs: 16, timeConstantMs: -90 }],
    [
      'a time constant that is not a number',
      { value: 0, elapsedMs: 16, timeConstantMs: Number.NaN },
    ],
    ['a negative time', { value: 0, elapsedMs: -16, timeConstantMs: 90 }],
    ['an infinite time', { value: 0, elapsedMs: Infinity, timeConstantMs: 90 }],
    ['a value that is not a number', { value: Number.NaN, elapsedMs: 16, timeConstantMs: 90 }],
  ])('reaches the target at once for %s', (_, params) => {
    expect(easeTowards({ ...params, target: 100 })).toBe(100);
  });
});

describe('getPointerInfluence', () => {
  it.each([
    [0, 1],
    [110, 0.5625],
    [220, 0],
    [300, 0],
  ])('gives a dot %s px away from the center %s in an area of 220 px', (distance, influence) => {
    expect(getPointerInfluence({ distance, radius: 220 })).toBeCloseTo(influence);
  });

  it('lights the area of REVEAL_RADIUS_PX by default', () => {
    expect(getPointerInfluence({ distance: REVEAL_RADIUS_PX / 2 })).toBeCloseTo(0.5625);
    expect(getPointerInfluence({ distance: REVEAL_RADIUS_PX })).toBe(0);
  });

  it('fades towards the edge of the area', () => {
    const influences = [0, 50, 100, 150, 200].map(distance => getPointerInfluence({ distance }));

    expect(influences).toEqual([...influences].sort((a, b) => b - a));
  });

  it.each([
    ['a negative distance', { distance: -10 }],
    ['a distance that is not a number', { distance: Number.NaN }],
    ['a radius of zero', { distance: 0, radius: 0 }],
    ['a radius that is not a number', { distance: 10, radius: Number.NaN }],
  ])('gives 0 for %s', (_, params) => {
    expect(getPointerInfluence(params)).toBe(0);
  });
});

describe('getRippleInfluence', () => {
  it('lights a dot on the ring fully, faded with the age of the ripple', () => {
    expect(getRippleInfluence({ distance: RING_DISTANCE_PX, age: RIPPLE_AGE_MS })).toBeCloseTo(
      RIPPLE_FADE,
    );
  });

  it('lights the point of the click fully at the time of the click', () => {
    expect(getRippleInfluence({ distance: 0, age: 0 })).toBe(1);
  });

  it('lights a dot one width away from the ring at about a third', () => {
    expect(
      getRippleInfluence({ distance: RING_DISTANCE_PX + RIPPLE_WIDTH_PX, age: RIPPLE_AGE_MS }),
    ).toBeCloseTo(Math.exp(-1) * RIPPLE_FADE);
  });

  it.each([
    ['once the ripple has faded', { distance: 0, age: RIPPLE_DURATION_MS }],
    ['before the click', { distance: 0, age: -1 }],
    ['for a negative distance', { distance: -10, age: 100 }],
    ['for a distance that is not a number', { distance: Number.NaN, age: 100 }],
    ['for an age that is not a number', { distance: 10, age: Number.NaN }],
  ])('gives 0 %s', (_, params) => {
    expect(getRippleInfluence(params)).toBe(0);
  });
});

describe('getFieldDot', () => {
  it('lights a dot near the pointer and pushes it away from it', () => {
    const influence = getPointerInfluence({ distance: 20 });

    const dot = getFieldDot({ point: { x: 120, y: 100 }, state: LIT_STATE, now: 0 });

    expect(dot.x).toBeCloseTo(120 + influence * PUSH_DISTANCE_PX);
    expect(dot.y).toBe(100);
    expect(dot.intensity).toBeCloseTo(influence);
  });

  it('pushes a dot along the line from the center', () => {
    const dot = getFieldDot({ point: { x: 130, y: 140 }, state: LIT_STATE, now: 0 });

    expect((dot.y - 140) / (dot.x - 130)).toBeCloseTo(40 / 30);
  });

  it('lights a dot as much as the field shows', () => {
    const point = { x: 120, y: 100 };
    const full = getFieldDot({ point, state: LIT_STATE, now: 0 });

    const half = getFieldDot({ point, state: { ...LIT_STATE, strength: 0.5 }, now: 0 });

    expect(half.intensity).toBeCloseTo(full.intensity / 2);
  });

  it('lights the dot under the pointer fully without moving it', () => {
    expect(getFieldDot({ point: CENTER, state: LIT_STATE, now: 0 })).toEqual({
      ...CENTER,
      intensity: 1,
    });
  });

  it('only lights the dots of a still field', () => {
    expect(
      getFieldDot({ point: { x: 120, y: 100 }, state: LIT_STATE, now: 0, isStill: true }),
    ).toEqual({ x: 120, y: 100, intensity: getPointerInfluence({ distance: 20 }) });
  });

  it('pushes a dot on the ring of a ripple outward', () => {
    const state = { ...INITIAL_FIELD_STATE, ripples: [RIPPLE] };

    const dot = getFieldDot({ point: { x: RING_DISTANCE_PX, y: 0 }, state, now: RIPPLE_AGE_MS });

    expect(dot.x).toBeCloseTo(RING_DISTANCE_PX + RIPPLE_FADE * RIPPLE_PUSH_PX);
    expect(dot.y).toBe(0);
    expect(dot.intensity).toBeCloseTo(RIPPLE_FADE);
  });

  it('adds the light of a ripple to the light of the pointer, up to 1', () => {
    const state = { ...LIT_STATE, ripples: [{ ...CENTER, startTime: 0 }] };

    expect(getFieldDot({ point: CENTER, state, now: 0 }).intensity).toBe(1);
  });

  it.each<[string, FieldState]>([
    ['before the pointer enters', INITIAL_FIELD_STATE],
    ['once the field faded out', { ...LIT_STATE, strength: 0 }],
    ['for a center that is not a point', { ...LIT_STATE, center: { x: Number.NaN, y: 0 } }],
    ['far from the pointer', { ...LIT_STATE, center: { x: 900, y: 900 } }],
    [
      'once its ripple faded',
      { ...INITIAL_FIELD_STATE, ripples: [{ ...CENTER, startTime: -2000 }] },
    ],
  ])('leaves a dot dark and in place %s', (_, state) => {
    expect(getFieldDot({ point: CENTER, state, now: 0 })).toEqual({ ...CENTER, intensity: 0 });
  });
});

describe('advanceFieldState', () => {
  const movingState: FieldState = {
    ...INITIAL_FIELD_STATE,
    center: { x: 0, y: 0 },
    pointer: { x: 100, y: 50 },
    isPointerInside: true,
  };

  it('moves the center towards the pointer, which it trails', () => {
    const { center } = advanceFieldState({
      state: movingState,
      now: 0,
      elapsedMs: POINTER_TIME_CONSTANT_MS,
    });

    expect(center?.x).toBeCloseTo(100 * ONE_TIME_CONSTANT_SHARE);
    expect(center?.y).toBeCloseTo(50 * ONE_TIME_CONSTANT_SHARE);
  });

  it('fades the field in while the pointer is on the page', () => {
    const { strength } = advanceFieldState({
      state: movingState,
      now: 0,
      elapsedMs: FADE_TIME_CONSTANT_MS,
    });

    expect(strength).toBeCloseTo(ONE_TIME_CONSTANT_SHARE);
  });

  it('fades the field out once the pointer left', () => {
    const { strength } = advanceFieldState({
      state: { ...LIT_STATE, isPointerInside: false },
      now: 0,
      elapsedMs: FADE_TIME_CONSTANT_MS,
    });

    expect(strength).toBeCloseTo(1 - ONE_TIME_CONSTANT_SHARE);
  });

  it('puts a still field on the pointer, fully shown, at once', () => {
    const next = advanceFieldState({ state: movingState, now: 0, elapsedMs: 16, isStill: true });

    expect(next.center).toEqual(movingState.pointer);
    expect(next.strength).toBe(1);
  });

  it('starts the center on the pointer when it had none', () => {
    const state = { ...movingState, center: null };

    expect(advanceFieldState({ state, now: 0, elapsedMs: 16 }).center).toEqual(state.pointer);
  });

  it('keeps no center without a pointer', () => {
    const state = { ...INITIAL_FIELD_STATE, center: { x: 0, y: 0 } };

    expect(advanceFieldState({ state, now: 0, elapsedMs: 16 }).center).toBeNull();
  });

  it('drops the ripples that faded out', () => {
    const now = 5000;
    const spreading = { ...RIPPLE, startTime: now - RIPPLE_DURATION_MS + 1 };
    const faded = { ...RIPPLE, startTime: now - RIPPLE_DURATION_MS };
    const state = { ...LIT_STATE, ripples: [faded, spreading] };

    expect(advanceFieldState({ state, now, elapsedMs: 16 }).ripples).toEqual([spreading]);
  });

  it('keeps whether the pointer is on the page', () => {
    expect(advanceFieldState({ state: movingState, now: 0, elapsedMs: 16 }).isPointerInside).toBe(
      true,
    );
  });
});

describe('isFieldSettled', () => {
  it.each<[string, FieldState]>([
    ['before the pointer enters', INITIAL_FIELD_STATE],
    ['once fully shown on the pointer', LIT_STATE],
    [
      'with its center closer to the pointer than SETTLED_DISTANCE_PX',
      { ...LIT_STATE, center: { x: CENTER.x + SETTLED_DISTANCE_PX / 2, y: CENTER.y } },
    ],
    [
      'within SETTLED_STRENGTH of fully shown',
      { ...LIT_STATE, strength: 1 - SETTLED_STRENGTH / 2 },
    ],
    ['once faded out', { ...LIT_STATE, isPointerInside: false, strength: 0 }],
  ])('counts the field as settled %s', (_, state) => {
    expect(isFieldSettled(state)).toBe(true);
  });

  it.each<[string, FieldState]>([
    ['while a ripple spreads', { ...LIT_STATE, ripples: [RIPPLE] }],
    ['while it fades in', { ...LIT_STATE, strength: 0.5 }],
    ['while it fades out', { ...LIT_STATE, isPointerInside: false }],
    [
      'while its center trails the pointer',
      { ...LIT_STATE, center: { x: CENTER.x + 2 * SETTLED_DISTANCE_PX, y: CENTER.y } },
    ],
  ])('keeps the field moving %s', (_, state) => {
    expect(isFieldSettled(state)).toBe(false);
  });
});

describe('movePointer', () => {
  const pointer = { x: 200, y: 300 };

  it('starts the field on the pointer when it enters the page', () => {
    expect(movePointer({ state: INITIAL_FIELD_STATE, pointer })).toEqual({
      ...INITIAL_FIELD_STATE,
      center: pointer,
      pointer,
      isPointerInside: true,
    });
  });

  it('lets the center of a shown field trail the pointer', () => {
    expect(movePointer({ state: LIT_STATE, pointer })).toEqual({ ...LIT_STATE, pointer });
  });

  it('starts a field that faded out on the pointer, rather than where it left', () => {
    const state = { ...LIT_STATE, isPointerInside: false, strength: SETTLED_STRENGTH / 2 };

    expect(movePointer({ state, pointer }).center).toEqual(pointer);
  });

  it('starts a field whose center is not a point on the pointer', () => {
    const state = { ...LIT_STATE, center: { x: Number.NaN, y: 0 } };

    expect(movePointer({ state, pointer }).center).toEqual(pointer);
  });

  it.each([
    ['without coordinates', null],
    ['with a coordinate that is not a number', { x: Number.NaN, y: 300 }],
    ['with an infinite coordinate', { x: 200, y: Infinity }],
  ])('ignores a pointer %s', (_, invalidPointer) => {
    expect(movePointer({ state: LIT_STATE, pointer: invalidPointer as FieldPoint })).toBe(
      LIT_STATE,
    );
  });
});

describe('addRipple', () => {
  it('adds a ripple after the others', () => {
    const ripple = { x: 200, y: 300, startTime: 1000 };
    const state = { ...LIT_STATE, ripples: [RIPPLE] };

    expect(addRipple({ state, ripple })).toEqual({ ...LIT_STATE, ripples: [RIPPLE, ripple] });
  });

  it(`drops the oldest ripple beyond ${MAX_RIPPLES}`, () => {
    const ripples = Array.from({ length: MAX_RIPPLES + 1 }, (_, index) => ({
      ...RIPPLE,
      startTime: index,
    }));

    const state = ripples.reduce(
      (current, ripple) => addRipple({ state: current, ripple }),
      INITIAL_FIELD_STATE,
    );

    expect(state.ripples).toEqual(ripples.slice(1));
  });

  it.each([
    ['without coordinates', { startTime: 1000 }],
    ['without a time', { x: 0, y: 0 }],
    ['with a time that is not a number', { x: 0, y: 0, startTime: Number.NaN }],
  ])('ignores a ripple %s', (_, ripple) => {
    expect(addRipple({ state: LIT_STATE, ripple: ripple as Ripple })).toBe(LIT_STATE);
  });
});

describe('drawPointerField', () => {
  const size = { width: 800, height: 600 };
  const draw = ({
    points = [CENTER],
    state = LIT_STATE,
    now = 0,
    isStill = false,
  }: {
    points?: FieldPoint[];
    state?: FieldState;
    now?: number;
    isStill?: boolean;
  }) => {
    const fake = createFakeCanvasContext();
    fake.spies.globalAlpha = 0.3;
    drawPointerField({
      context: fake.context,
      size,
      points,
      state,
      now,
      colors: FIELD_COLORS,
      isStill,
    });
    return fake;
  };

  it('clears the canvas, then draws nothing before the pointer enters', () => {
    const { spies, fills } = draw({ state: INITIAL_FIELD_STATE });

    expect(spies.clearRect).toHaveBeenCalledWith(0, 0, size.width, size.height);
    expect(spies.fillRect).not.toHaveBeenCalled();
    expect(fills).toEqual([]);
    expect(spies.globalAlpha).toBe(1);
  });

  it('draws a glow of the accent around the center, as much as the field shows', () => {
    const { spies, gradient, glowOpacities } = draw({ state: { ...LIT_STATE, strength: 0.4 } });

    expect(spies.createRadialGradient).toHaveBeenCalledWith(
      CENTER.x,
      CENTER.y,
      0,
      CENTER.x,
      CENTER.y,
      GLOW_RADIUS_PX,
    );
    expect(gradient.addColorStop).toHaveBeenCalledWith(0, FIELD_COLORS.glow);
    expect(gradient.addColorStop).toHaveBeenCalledWith(1, FIELD_COLORS.glowEdge);
    expect(spies.fillRect).toHaveBeenCalledWith(
      CENTER.x - GLOW_RADIUS_PX,
      CENTER.y - GLOW_RADIUS_PX,
      2 * GLOW_RADIUS_PX,
      2 * GLOW_RADIUS_PX,
    );
    expect(glowOpacities).toEqual([0.4]);
    expect(spies.globalAlpha).toBe(1);
  });

  it('draws the dot under the pointer at its largest, in gray and then in the accent', () => {
    const radius = DOT_RADIUS_PX + DOT_GROWTH_PX;

    expect(draw({}).fills).toEqual([
      { ...CENTER, radius, color: FIELD_COLORS.dot, opacity: 1 },
      { ...CENTER, radius, color: FIELD_COLORS.litDot, opacity: 1 },
    ]);
  });

  it('draws a dot towards the edge smaller, gray rather than in the accent', () => {
    const point = { x: CENTER.x, y: CENTER.y + 150 };
    const intensity = getPointerInfluence({ distance: 150 });

    const [dim, lit] = draw({ points: [point] }).fills;

    expect(dim.radius).toBeCloseTo(DOT_RADIUS_PX + intensity * DOT_GROWTH_PX);
    expect(dim.opacity).toBeCloseTo(intensity);
    expect(lit.opacity).toBeCloseTo(intensity ** LIT_DOT_EXPONENT);
    expect(lit.opacity).toBeLessThan(dim.opacity);
  });

  it('draws the dots where the pointer pushed them', () => {
    const [dot] = draw({ points: [{ x: 120, y: 100 }] }).fills;

    expect(dot.x).toBeGreaterThan(120);
  });

  it('draws the dots of a still field in their place', () => {
    const [dot] = draw({ points: [{ x: 120, y: 100 }], isStill: true }).fills;

    expect(dot.x).toBe(120);
  });

  it('skips the dots that nothing lights, so the grid only shows around the pointer', () => {
    const farPoint = { x: CENTER.x + REVEAL_RADIUS_PX, y: CENTER.y };
    const edgePoint = { x: CENTER.x + REVEAL_RADIUS_PX - 1, y: CENTER.y };

    expect(draw({ points: [farPoint, edgePoint] }).fills).toEqual([]);
  });

  it('draws the ring of a ripple without the pointer', () => {
    const state = { ...INITIAL_FIELD_STATE, ripples: [RIPPLE] };

    const { fills, spies } = draw({
      points: [{ x: RING_DISTANCE_PX, y: 0 }],
      state,
      now: RIPPLE_AGE_MS,
    });

    expect(spies.fillRect).not.toHaveBeenCalled();
    expect(fills).toHaveLength(2);
  });
});

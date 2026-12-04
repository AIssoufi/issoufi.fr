/** Dot that a fake context filled: the arc of the path, with the color and opacity of the fill. */
export interface FilledDot {
  x: number;
  y: number;
  radius: number;
  color: unknown;
  opacity: number;
}

/**
 * Creates a fake 2D context of a canvas, which jsdom lacks, that records what is drawn on it: the
 * calls of each method, and every dot filled with the color and opacity it had then.
 *
 * @returns The context, to give to the code under test, its spies and the dots it filled, and
 * `glowOpacities`, the opacity of each fill of a rectangle (the glow) when it was filled.
 *
 * @example
 * const { context, fills } = createFakeCanvasContext();
 * drawPointerField({ context, size, points, state, now: 0, colors: FIELD_COLORS });
 * expect(fills).toHaveLength(2);
 */
export const createFakeCanvasContext = () => {
  const fills: FilledDot[] = [];
  const glowOpacities: number[] = [];
  let lastArc = { x: 0, y: 0, radius: 0 };
  const gradient = { addColorStop: vi.fn() };

  const spies = {
    globalAlpha: 1,
    fillStyle: '' as unknown,
    clearRect: vi.fn(),
    setTransform: vi.fn(),
    createRadialGradient: vi.fn(() => gradient),
    fillRect: vi.fn(() => {
      glowOpacities.push(spies.globalAlpha);
    }),
    beginPath: vi.fn(),
    arc: vi.fn((x: number, y: number, radius: number) => {
      lastArc = { x, y, radius };
    }),
    fill: vi.fn(() => {
      fills.push({ ...lastArc, color: spies.fillStyle, opacity: spies.globalAlpha });
    }),
  };

  return {
    context: spies as unknown as CanvasRenderingContext2D,
    spies,
    gradient,
    fills,
    glowOpacities,
  };
};

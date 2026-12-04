import { renderHook } from '@testing-library/react';

import { createFakeCanvasContext } from '../../canvasTestUtils.ts';
import {
  MAX_PIXEL_RATIO,
  PUSH_DISTANCE_PX,
  REVEAL_RADIUS_PX,
  RIPPLE_DURATION_MS,
  RIPPLE_PUSH_PX,
  RIPPLE_SPEED_PX_PER_MS,
} from '../../constants.ts';
import { usePointerField } from './usePointerField.ts';

/** Time between two frames of a 60 Hz screen, in milliseconds. */
const FRAME_MS = 16;

/** Most frames that a test runs, far more than the field takes to settle. */
const MAX_FRAMES = 500;

const CANVAS_WIDTH_PX = 800;
const CANVAS_HEIGHT_PX = 600;
const POINTER = { clientX: 400, clientY: 300 };

/** Replaces the animation frames with ones that the test runs, at the time it chooses. */
const stubAnimationFrames = () => {
  const callbacks = new Map<number, FrameRequestCallback>();
  let lastId = 0;
  const requestAnimationFrame = vi.fn((callback: FrameRequestCallback) => {
    lastId += 1;
    callbacks.set(lastId, callback);
    return lastId;
  });
  const cancelAnimationFrame = vi.fn((id: number) => callbacks.delete(id));
  vi.stubGlobal('requestAnimationFrame', requestAnimationFrame);
  vi.stubGlobal('cancelAnimationFrame', cancelAnimationFrame);

  /** Runs the frames requested so far, at a time. */
  const runFrame = (time: number) => {
    const pending = [...callbacks.values()];
    callbacks.clear();
    pending.forEach(callback => callback(time));
  };

  /**
   * Runs frames one after the other while the field requests them.
   *
   * @returns The number of frames run, and the time after the last one.
   */
  const runUntilSettled = ({ from = 0 } = {}) => {
    let time = from;
    let count = 0;
    while (callbacks.size > 0 && count < MAX_FRAMES) {
      runFrame(time);
      time += FRAME_MS;
      count += 1;
    }
    return { count, time };
  };

  return {
    requestAnimationFrame,
    cancelAnimationFrame,
    hasPendingFrame: () => callbacks.size > 0,
    runFrame,
    runUntilSettled,
  };
};

/** Creates a canvas of the size of the screen, whose context the fake one replaces. */
const createCanvas = ({ context }: { context: CanvasRenderingContext2D | null }) => {
  const canvas = document.createElement('canvas');
  Object.defineProperty(canvas, 'clientWidth', { value: CANVAS_WIDTH_PX, configurable: true });
  Object.defineProperty(canvas, 'clientHeight', { value: CANVAS_HEIGHT_PX, configurable: true });
  const getContext = vi
    .spyOn(HTMLCanvasElement.prototype, 'getContext')
    .mockReturnValue(context as unknown as ReturnType<HTMLCanvasElement['getContext']>);
  return { canvas, getContext };
};

const movePointer = ({
  pointerType = 'mouse',
  ...point
}: { pointerType?: string; clientX?: number; clientY?: number } = {}) => {
  window.dispatchEvent(new PointerEvent('pointermove', { ...POINTER, ...point, pointerType }));
};

const pressPointer = ({ pointerType = 'mouse' } = {}) => {
  window.dispatchEvent(new PointerEvent('pointerdown', { ...POINTER, pointerType }));
};

/** Moves the pointer out of the page, to `relatedTarget`: `null` for out of the window. */
const leavePage = ({ relatedTarget = null }: { relatedTarget?: EventTarget | null } = {}) => {
  document.body.dispatchEvent(new PointerEvent('pointerout', { bubbles: true, relatedTarget }));
};

const getDistanceToPointer = ({ x, y }: { x: number; y: number }) =>
  Math.hypot(x - POINTER.clientX, y - POINTER.clientY);

describe('usePointerField', () => {
  const setUp = ({ isEnabled = true, isStill = false, hasContext = true } = {}) => {
    const fake = createFakeCanvasContext();
    const frames = stubAnimationFrames();
    const { canvas, getContext } = createCanvas({ context: hasContext ? fake.context : null });
    const now = vi.spyOn(performance, 'now').mockReturnValue(0);
    const canvasRef = { current: canvas };
    const hook = renderHook(props => usePointerField(props), {
      initialProps: { canvasRef, isEnabled, isStill },
    });
    return { ...fake, ...frames, ...hook, canvas, canvasRef, getContext, now };
  };

  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  it('draws nothing and follows nothing while disabled, by default', () => {
    const fake = createFakeCanvasContext();
    const { requestAnimationFrame } = stubAnimationFrames();
    const { canvas, getContext } = createCanvas({ context: fake.context });

    renderHook(() => usePointerField({ canvasRef: { current: canvas } }));
    movePointer();

    expect(getContext).not.toHaveBeenCalled();
    expect(requestAnimationFrame).not.toHaveBeenCalled();
  });

  it('does nothing without a canvas', () => {
    const { requestAnimationFrame } = stubAnimationFrames();

    renderHook(() => usePointerField({ canvasRef: { current: null }, isEnabled: true }));
    movePointer();

    expect(requestAnimationFrame).not.toHaveBeenCalled();
  });

  it('does nothing where the canvas cannot draw', () => {
    const { requestAnimationFrame, getContext } = setUp({ hasContext: false });

    movePointer();

    expect(getContext).toHaveBeenCalledWith('2d');
    expect(requestAnimationFrame).not.toHaveBeenCalled();
  });

  it('sizes the canvas to the screen, at its pixel ratio up to MAX_PIXEL_RATIO', () => {
    vi.stubGlobal('devicePixelRatio', MAX_PIXEL_RATIO + 1);

    const { canvas, spies, fills } = setUp();

    expect(canvas.width).toBe(CANVAS_WIDTH_PX * MAX_PIXEL_RATIO);
    expect(canvas.height).toBe(CANVAS_HEIGHT_PX * MAX_PIXEL_RATIO);
    expect(spies.setTransform).toHaveBeenCalledWith(MAX_PIXEL_RATIO, 0, 0, MAX_PIXEL_RATIO, 0, 0);
    expect(spies.clearRect).toHaveBeenCalledWith(0, 0, CANVAS_WIDTH_PX, CANVAS_HEIGHT_PX);
    expect(fills).toEqual([]);
  });

  it('follows the size of the window', () => {
    vi.stubGlobal('devicePixelRatio', 1);
    const { canvas, spies } = setUp();
    Object.defineProperty(canvas, 'clientWidth', { value: 300, configurable: true });

    window.dispatchEvent(new Event('resize'));

    expect(canvas.width).toBe(300);
    expect(spies.clearRect).toHaveBeenLastCalledWith(0, 0, 300, CANVAS_HEIGHT_PX);
  });

  it('waits for the pointer before drawing a frame', () => {
    const { requestAnimationFrame } = setUp();

    expect(requestAnimationFrame).not.toHaveBeenCalled();
  });

  it('lights the dots around a mouse, then stops drawing once the field settles', () => {
    const { requestAnimationFrame, runUntilSettled, fills } = setUp();

    movePointer();
    movePointer();
    expect(requestAnimationFrame).toHaveBeenCalledTimes(1);

    const { count } = runUntilSettled();

    expect(count).toBeLessThan(MAX_FRAMES);
    expect(fills.length).toBeGreaterThan(0);
    const isNearPointer = (dot: { x: number; y: number }) =>
      getDistanceToPointer(dot) < REVEAL_RADIUS_PX + PUSH_DISTANCE_PX;
    expect(fills.every(isNearPointer)).toBe(true);
  });

  it('ignores the moves and the taps of a finger, which hovers nothing', () => {
    const { requestAnimationFrame } = setUp();

    movePointer({ pointerType: 'touch' });
    pressPointer({ pointerType: 'touch' });

    expect(requestAnimationFrame).not.toHaveBeenCalled();
  });

  it('sends a ripple through the dots from a click', () => {
    const { runFrame, runUntilSettled, hasPendingFrame, fills, now } = setUp();
    const clickTime = 1000;
    const ringAge = 100;
    now.mockReturnValue(clickTime);

    pressPointer();
    expect(hasPendingFrame()).toBe(true);
    runFrame(clickTime + ringAge);

    const ringDistance = ringAge * RIPPLE_SPEED_PX_PER_MS;
    const isOnRing = (dot: { x: number; y: number }) =>
      Math.abs(getDistanceToPointer(dot) - ringDistance) < RIPPLE_PUSH_PX * 4;
    expect(fills.length).toBeGreaterThan(0);
    expect(fills.some(isOnRing)).toBe(true);

    const { time } = runUntilSettled({ from: clickTime + ringAge + FRAME_MS });
    expect(time).toBeGreaterThanOrEqual(clickTime + RIPPLE_DURATION_MS);
  });

  it('shows a still field at once, in a single frame, and sends no ripple', () => {
    const { runUntilSettled, requestAnimationFrame, fills } = setUp({ isStill: true });

    pressPointer();
    expect(requestAnimationFrame).not.toHaveBeenCalled();

    movePointer();
    const { count } = runUntilSettled();

    expect(count).toBe(1);
    expect(fills.length).toBeGreaterThan(0);
  });

  it.each([
    ['leaves the window', () => leavePage()],
    ['the window loses the focus', () => window.dispatchEvent(new Event('blur'))],
  ])('fades the field out when the pointer %s', (_, leave) => {
    const { runUntilSettled, fills } = setUp();
    /** Draws the field as it is now, as a resize does, and gives the dots it filled. */
    const drawNow = () => {
      fills.length = 0;
      window.dispatchEvent(new Event('resize'));
      return [...fills];
    };
    movePointer();
    const { time } = runUntilSettled();
    expect(drawNow().length).toBeGreaterThan(0);

    leave();
    const { count } = runUntilSettled({ from: time });

    expect(count).toBeGreaterThan(1);
    expect(count).toBeLessThan(MAX_FRAMES);
    expect(drawNow()).toEqual([]);
  });

  it('keeps the field when the pointer moves from an element to another', () => {
    const { runUntilSettled, hasPendingFrame } = setUp();
    movePointer();
    runUntilSettled();

    leavePage({ relatedTarget: document.body });

    expect(hasPendingFrame()).toBe(false);
  });

  it('starts again on the pointer after it faded out', () => {
    const { runUntilSettled, runFrame, fills } = setUp();
    movePointer();
    const settled = runUntilSettled();
    leavePage();
    const faded = runUntilSettled({ from: settled.time });

    movePointer({ clientX: 100, clientY: 100 });
    fills.length = 0;
    runFrame(faded.time);
    runFrame(faded.time + FRAME_MS);

    const isNearNewPointer = ({ x, y }: { x: number; y: number }) =>
      Math.hypot(x - 100, y - 100) < REVEAL_RADIUS_PX + PUSH_DISTANCE_PX;
    expect(fills.length).toBeGreaterThan(0);
    expect(fills.every(isNearNewPointer)).toBe(true);
  });

  it('stops, clears the canvas and stops listening on unmount', () => {
    const { unmount, cancelAnimationFrame, requestAnimationFrame, spies, canvas } = setUp();
    movePointer();
    const frameId = requestAnimationFrame.mock.results[0]?.value;

    unmount();
    movePointer();

    expect(cancelAnimationFrame).toHaveBeenCalledWith(frameId);
    expect(spies.clearRect).toHaveBeenLastCalledWith(0, 0, canvas.width, canvas.height);
    expect(requestAnimationFrame).toHaveBeenCalledTimes(1);
  });

  it('cancels no frame on unmount when none is on its way', () => {
    const { unmount, cancelAnimationFrame } = setUp();

    unmount();

    expect(cancelAnimationFrame).not.toHaveBeenCalled();
  });

  it('stops following the pointer once disabled', () => {
    const { rerender, canvasRef, requestAnimationFrame, spies } = setUp();

    rerender({ canvasRef, isEnabled: false, isStill: false });
    movePointer();
    pressPointer();
    window.dispatchEvent(new Event('blur'));
    leavePage();

    expect(requestAnimationFrame).not.toHaveBeenCalled();
    expect(spies.clearRect).toHaveBeenCalledTimes(2);
  });
});

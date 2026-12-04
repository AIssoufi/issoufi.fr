import { type RefObject, useEffect } from 'react';

import { isFingerPointer } from '../../../../utils/pointer.ts';
import { FIELD_COLORS, GRID_SPACING_PX, INITIAL_FIELD_STATE } from '../../constants.ts';
import type { FieldPoint, FieldSize, FieldState } from '../../types.ts';
import {
  addRipple,
  advanceFieldState,
  drawPointerField,
  getCanvasPixelRatio,
  isFieldSettled,
  listGridPoints,
  movePointer,
} from '../../utils.ts';

/** Parameters of {@link usePointerField}. */
interface UsePointerFieldParams {
  /** Canvas that the field draws on, which covers the screen. */
  canvasRef: RefObject<HTMLCanvasElement | null>;
  /** Whether the field follows the pointer: on a screen whose pointer hovers. @default false */
  isEnabled?: boolean;
  /**
   * Whether the field stands still, for a visitor who asked to reduce motion: it lights the dots
   * under the pointer at once, without pushing them, trailing the pointer or sending ripples.
   * @default false
   */
  isStill?: boolean;
}

/** Gives the point of the screen of a pointer event. */
const getEventPoint = ({ clientX, clientY }: PointerEvent): FieldPoint => ({
  x: clientX,
  y: clientY,
});

/**
 * Draws the field of dots that follows the pointer on a canvas, while enabled: the dots light up
 * around the pointer, and a click sends a ripple through them. It draws in animation frames only
 * while something moves, then waits for the pointer, and ignores the moves of a finger. Resizes
 * the canvas with the window, at the pixel ratio of the screen. Stops and clears the canvas once
 * disabled and on unmount. Does nothing when the browser cannot draw on a canvas.
 */
export function usePointerField({
  canvasRef,
  isEnabled = false,
  isStill = false,
}: UsePointerFieldParams): void {
  useEffect(() => {
    const canvas = canvasRef.current;
    const context = isEnabled ? canvas?.getContext('2d') : null;
    if (!canvas || !context) return;

    let size: FieldSize = { width: 0, height: 0 };
    let points: FieldPoint[] = [];
    let state: FieldState = INITIAL_FIELD_STATE;
    let frameId: number | null = null;
    let lastFrameTime: number | null = null;

    const draw = (now: number) =>
      drawPointerField({ context, size, points, state, now, colors: FIELD_COLORS, isStill });

    const drawFrame = (now: number) => {
      const elapsedMs = lastFrameTime === null ? 0 : now - lastFrameTime;
      state = advanceFieldState({ state, now, elapsedMs, isStill });
      draw(now);

      const isSettled = isFieldSettled(state);
      frameId = isSettled ? null : requestAnimationFrame(drawFrame);
      lastFrameTime = isSettled ? null : now;
    };

    /** Draws from the next frame on, unless a frame is already on its way. */
    const animate = () => {
      frameId ??= requestAnimationFrame(drawFrame);
    };

    const resize = () => {
      size = { width: canvas.clientWidth, height: canvas.clientHeight };
      const pixelRatio = getCanvasPixelRatio(window.devicePixelRatio);
      canvas.width = Math.round(size.width * pixelRatio);
      canvas.height = Math.round(size.height * pixelRatio);
      context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
      points = listGridPoints({ size, spacing: GRID_SPACING_PX });
      draw(performance.now());
    };

    const handlePointerMove = (event: PointerEvent) => {
      if (isFingerPointer(event)) return;

      state = movePointer({ state, pointer: getEventPoint(event) });
      animate();
    };

    const handlePointerDown = (event: PointerEvent) => {
      if (isStill || isFingerPointer(event)) return;

      state = addRipple({
        state,
        ripple: { ...getEventPoint(event), startTime: performance.now() },
      });
      animate();
    };

    /** Fades the field out once the pointer leaves the page, to another window or out of it. */
    const handlePointerOut = (event: PointerEvent) => {
      if (event.relatedTarget !== null) return;

      state = { ...state, isPointerInside: false };
      animate();
    };

    const handleBlur = () => {
      state = { ...state, isPointerInside: false };
      animate();
    };

    resize();
    window.addEventListener('resize', resize);
    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    window.addEventListener('pointerdown', handlePointerDown, { passive: true });
    document.addEventListener('pointerout', handlePointerOut);
    window.addEventListener('blur', handleBlur);

    return () => {
      if (frameId !== null) cancelAnimationFrame(frameId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerdown', handlePointerDown);
      document.removeEventListener('pointerout', handlePointerOut);
      window.removeEventListener('blur', handleBlur);
      context.clearRect(0, 0, canvas.width, canvas.height);
    };
  }, [canvasRef, isEnabled, isStill]);
}

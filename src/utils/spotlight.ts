import type { PointerEvent } from 'react';

import {
  SPOTLIGHT_X_PROPERTY,
  SPOTLIGHT_Y_PROPERTY,
  TILT_X_PROPERTY,
  TILT_Y_PROPERTY,
} from '../theme/constants.ts';
import { isFingerPointer } from './pointer.ts';

/** Point inside an element, in CSS pixels from its top left corner. */
interface ElementPoint {
  x: number;
  y: number;
}

/**
 * Where the pointer is over an element on each axis, from -1 at its left or top edge to 1 at its
 * right or bottom edge, 0 at its center.
 */
interface PointerTilt {
  x: number;
  y: number;
}

/** Tilt of a pointer on the right or bottom edge of an element; its opposite is the other edge. */
const EDGE_TILT = 1;

/** Parameters of {@link getPointInElement}. */
interface GetPointInElementParams {
  /** Horizontal position of the pointer on the screen, `clientX` of its event. */
  clientX?: number;
  /** Vertical position of the pointer on the screen, `clientY` of its event. */
  clientY?: number;
  /** Box of the element on the screen, as `getBoundingClientRect()` gives it. */
  box?: Pick<DOMRect, 'left' | 'top'> | null;
}

/**
 * Gives the point of an element under the pointer, from its top left corner.
 *
 * @returns The point, outside the element for a pointer beside it, or `null` when a position is
 * missing or not a finite number.
 *
 * @example
 * getPointInElement({ clientX: 420, clientY: 310, box: { left: 400, top: 250 } });
 * // { x: 20, y: 60 }
 */
export const getPointInElement = ({
  clientX,
  clientY,
  box,
}: GetPointInElementParams = {}): ElementPoint | null => {
  const x = Number(clientX) - Number(box?.left);
  const y = Number(clientY) - Number(box?.top);
  const isValidPoint = Number.isFinite(x) && Number.isFinite(y);

  return isValidPoint ? { x, y } : null;
};

/** Parameters of {@link getAxisTilt}. */
interface GetAxisTiltParams {
  /** Position of the pointer on the axis, in CSS pixels from the start of the element. */
  position?: number;
  /** Length of the element on the axis, in CSS pixels. */
  length?: number;
}

/**
 * Gives where the pointer is on one axis of an element, from -1 at its start to 1 at its end,
 * kept at the edge for a pointer beyond it.
 *
 * @returns The tilt, or `null` for an element without a length or a position that is not a
 * finite number.
 */
const getAxisTilt = ({ position, length }: GetAxisTiltParams): number | null => {
  const elementLength = Number(length);
  const hasLength = Number.isFinite(elementLength) && elementLength > 0;
  if (!hasLength) return null;

  // From 0 to 1 along the element, then from -1 to 1 around its center
  const fraction = Number(position) / elementLength;
  const tilt = EDGE_TILT * (2 * fraction - 1);
  if (!Number.isFinite(tilt)) return null;

  return Math.min(Math.max(tilt, -EDGE_TILT), EDGE_TILT);
};

/** Parameters of {@link getPointerTilt}. */
interface GetPointerTiltParams {
  /** Point of the element under the pointer, as {@link getPointInElement} gives it. */
  point?: ElementPoint | null;
  /** Size of the element on the screen, as `getBoundingClientRect()` gives it. */
  size?: Pick<DOMRect, 'width' | 'height'> | null;
}

/**
 * Gives where the pointer is over an element on each axis, from -1 at its left or top edge to 1
 * at its right or bottom edge, which `pointerTilt` turns it by.
 *
 * @returns The tilt, kept at the edges for a point beside the element, or `null` when the point
 * or the size is missing, or the element has no width or no height.
 *
 * @example
 * getPointerTilt({ point: { x: 300, y: 50 }, size: { width: 400, height: 200 } });
 * // { x: 0.5, y: -0.5 }
 */
export const getPointerTilt = ({ point, size }: GetPointerTiltParams = {}): PointerTilt | null => {
  const x = getAxisTilt({ position: point?.x, length: size?.width });
  const y = getAxisTilt({ position: point?.y, length: size?.height });
  const isValidTilt = x !== null && y !== null;

  return isValidTilt ? { x, y } : null;
};

/**
 * Makes an element follow the pointer that moves over it: its `onPointerMove` handler, which
 * writes in its custom properties the point under the pointer, which the glow of
 * `pointerSpotlight` is centered on, and where that point is from its center, which
 * `pointerTilt` turns it by. Both follow the pointer without a render. Ignores a finger, which
 * hovers nothing.
 *
 * @example
 * <Card onPointerMove={followPointer}>…</Card>
 */
export const followPointer = (event: PointerEvent<HTMLElement>): void => {
  if (isFingerPointer(event)) return;

  const element = event.currentTarget;
  const box = element.getBoundingClientRect();
  const point = getPointInElement({ clientX: event.clientX, clientY: event.clientY, box });
  if (!point) return;

  element.style.setProperty(SPOTLIGHT_X_PROPERTY, `${point.x}px`);
  element.style.setProperty(SPOTLIGHT_Y_PROPERTY, `${point.y}px`);

  const tilt = getPointerTilt({ point, size: box });
  if (!tilt) return;

  element.style.setProperty(TILT_X_PROPERTY, String(tilt.x));
  element.style.setProperty(TILT_Y_PROPERTY, String(tilt.y));
};

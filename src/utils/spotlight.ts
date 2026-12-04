import type { PointerEvent } from 'react';

import { SPOTLIGHT_X_PROPERTY, SPOTLIGHT_Y_PROPERTY } from '../theme/constants.ts';
import { isFingerPointer } from './pointer.ts';

/** Point inside an element, in CSS pixels from its top left corner. */
interface ElementPoint {
  x: number;
  y: number;
}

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

/**
 * Moves the glow of `pointerSpotlight` to the point of an element under the pointer: its
 * `onPointerMove` handler, which writes the point in its custom properties, so that the glow
 * follows the pointer without a render. Ignores a finger, which hovers nothing.
 *
 * @example
 * <Card onPointerMove={followPointer}>…</Card>
 */
export const followPointer = (event: PointerEvent<HTMLElement>): void => {
  if (isFingerPointer(event)) return;

  const element = event.currentTarget;
  const point = getPointInElement({
    clientX: event.clientX,
    clientY: event.clientY,
    box: element.getBoundingClientRect(),
  });
  if (!point) return;

  element.style.setProperty(SPOTLIGHT_X_PROPERTY, `${point.x}px`);
  element.style.setProperty(SPOTLIGHT_Y_PROPERTY, `${point.y}px`);
};

import type { PointerEvent } from 'react';

import {
  SPOTLIGHT_X_PROPERTY,
  SPOTLIGHT_Y_PROPERTY,
  TILT_X_PROPERTY,
  TILT_Y_PROPERTY,
} from '../theme/constants.ts';
import { followPointer, getPointerTilt, getPointInElement } from './spotlight.ts';

describe('getPointerTilt', () => {
  const size = { width: 400, height: 200 };

  it.each([
    ['the center', { x: 200, y: 100 }, { x: 0, y: 0 }],
    ['the top left corner', { x: 0, y: 0 }, { x: -1, y: -1 }],
    ['the bottom right corner', { x: 400, y: 200 }, { x: 1, y: 1 }],
    ['a point right of the center and above it', { x: 300, y: 50 }, { x: 0.5, y: -0.5 }],
  ])('gives where the pointer is from the center of the element, at %s', (_, point, tilt) => {
    expect(getPointerTilt({ point, size })).toEqual(tilt);
  });

  it.each([
    ['left of and above', { x: -40, y: -10 }, { x: -1, y: -1 }],
    ['right of and below', { x: 460, y: 230 }, { x: 1, y: 1 }],
  ])('keeps a point %s the element at its edges', (_, point, tilt) => {
    expect(getPointerTilt({ point, size })).toEqual(tilt);
  });

  it.each([
    ['no parameters', undefined],
    ['no point', { size }],
    ['an empty point', { point: null, size }],
    ['no size', { point: { x: 200, y: 100 } }],
    ['an empty size', { point: { x: 200, y: 100 }, size: null }],
    ['an element without a width', { point: { x: 0, y: 100 }, size: { width: 0, height: 200 } }],
    ['an element without a height', { point: { x: 200, y: 0 }, size: { width: 400, height: 0 } }],
    ['a negative size', { point: { x: 200, y: 100 }, size: { width: -400, height: 200 } }],
    ['an infinite size', { point: { x: 200, y: 100 }, size: { width: Infinity, height: 200 } }],
    [
      'a size that is not a number',
      { point: { x: 200, y: 100 }, size: { width: 400, height: NaN } },
    ],
    ['a point that is not a number', { point: { x: NaN, y: 100 }, size }],
    ['an infinite point', { point: { x: 200, y: -Infinity }, size }],
  ])('gives null for %s', (_, params) => {
    expect(getPointerTilt(params)).toBeNull();
  });
});

describe('getPointInElement', () => {
  it('gives the point under the pointer from the top left corner of the element', () => {
    expect(getPointInElement({ clientX: 420, clientY: 310, box: { left: 400, top: 250 } })).toEqual(
      { x: 20, y: 60 },
    );
  });

  it('gives a point outside the element for a pointer beside it', () => {
    expect(getPointInElement({ clientX: 390, clientY: 240, box: { left: 400, top: 250 } })).toEqual(
      { x: -10, y: -10 },
    );
  });

  it.each([
    ['no parameters', undefined],
    ['no box', { clientX: 420, clientY: 310 }],
    ['an empty box', { clientX: 420, clientY: 310, box: null }],
    ['no position', { box: { left: 400, top: 250 } }],
    [
      'a position that is not a number',
      { clientX: Number.NaN, clientY: 310, box: { left: 0, top: 0 } },
    ],
    ['an infinite position', { clientX: 420, clientY: Infinity, box: { left: 0, top: 0 } }],
  ])('gives null for %s', (_, params) => {
    expect(getPointInElement(params)).toBeNull();
  });
});

describe('followPointer', () => {
  /** Creates an element whose box starts at (400, 250) on the screen. */
  const createElement = () => {
    const element = document.createElement('div');
    vi.spyOn(element, 'getBoundingClientRect').mockReturnValue(
      DOMRect.fromRect({ x: 400, y: 250, width: 300, height: 200 }),
    );
    return element;
  };

  /** A pointer move over the element, as React gives it to its handler. */
  const createEvent = ({
    element,
    pointerType = 'mouse',
    clientX = 420,
    clientY = 310,
  }: {
    element: HTMLElement;
    pointerType?: string;
    clientX?: number;
    clientY?: number;
  }) => ({ currentTarget: element, pointerType, clientX, clientY }) as PointerEvent<HTMLElement>;

  it('writes the point under the pointer in the custom properties of the element', () => {
    const element = createElement();

    followPointer(createEvent({ element }));

    expect(element.style.getPropertyValue(SPOTLIGHT_X_PROPERTY)).toBe('20px');
    expect(element.style.getPropertyValue(SPOTLIGHT_Y_PROPERTY)).toBe('60px');
  });

  it('writes where the pointer is from the center of the element, which tilts it', () => {
    const element = createElement();

    // 225 px from the left of a 300 px wide box, 50 px from the top of a 200 px high one
    followPointer(createEvent({ element, clientX: 625, clientY: 300 }));

    expect(element.style.getPropertyValue(TILT_X_PROPERTY)).toBe('0.5');
    expect(element.style.getPropertyValue(TILT_Y_PROPERTY)).toBe('-0.5');
  });

  it('moves the glow but leaves the tilt of an element without a size, as one not laid out', () => {
    const element = document.createElement('div');

    followPointer(createEvent({ element }));

    expect(element.style.getPropertyValue(SPOTLIGHT_X_PROPERTY)).toBe('420px');
    expect(element.style.getPropertyValue(TILT_X_PROPERTY)).toBe('');
    expect(element.style.getPropertyValue(TILT_Y_PROPERTY)).toBe('');
  });

  it.each([
    ['a finger, which hovers nothing', { pointerType: 'touch' }],
    ['a pointer without a position', { clientX: Number.NaN }],
  ])('ignores %s', (_, override) => {
    const element = createElement();

    followPointer(createEvent({ element, ...override }));

    for (const property of [
      SPOTLIGHT_X_PROPERTY,
      SPOTLIGHT_Y_PROPERTY,
      TILT_X_PROPERTY,
      TILT_Y_PROPERTY,
    ]) {
      expect(element.style.getPropertyValue(property)).toBe('');
    }
  });
});

import type { PointerEvent } from 'react';

import { SPOTLIGHT_X_PROPERTY, SPOTLIGHT_Y_PROPERTY } from '../theme/constants.ts';
import { followPointer, getPointInElement } from './spotlight.ts';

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

  it.each([
    ['a finger, which hovers nothing', { pointerType: 'touch' }],
    ['a pointer without a position', { clientX: Number.NaN }],
  ])('ignores %s', (_, override) => {
    const element = createElement();

    followPointer(createEvent({ element, ...override }));

    expect(element.style.getPropertyValue(SPOTLIGHT_X_PROPERTY)).toBe('');
    expect(element.style.getPropertyValue(SPOTLIGHT_Y_PROPERTY)).toBe('');
  });
});

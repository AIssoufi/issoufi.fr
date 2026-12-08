import { styled } from 'styled-components';
import { render } from '@testing-library/react';

import { declaredStyle, mediaDeclaringStyle, serializeCssValue } from '../styleTestUtils.js';
import {
  FULL_MOTION_QUERY,
  HOVER_POINTER_QUERY,
  MAX_TILT_DEG,
  TILT_X_PROPERTY,
  TILT_Y_PROPERTY,
} from './constants.ts';
import { pointerTilt } from './tilt.styled.ts';
import { theme } from './theme.ts';

const TiltedCard = styled.div`
  ${pointerTilt}
`;

/** Media query of the tilt: a pointer that hovers, for a visitor who did not reduce motion. */
const TILT_MEDIA = `${HOVER_POINTER_QUERY} and ${FULL_MOTION_QUERY}`;

const renderCard = () => render(<TiltedCard data-testid="card" />).getByTestId('card');

/** Transition of the element, at rest or under the pointer. */
const transition = ({ card, isHovered = false }) =>
  declaredStyle({
    element: card,
    property: 'transition',
    ...(isHovered && { pseudo: ':hover', media: TILT_MEDIA }),
  });

/**
 * Transitions of a `transition` list, split at its commas but not at those of a `cubic-bezier()`,
 * so that a test compares each one whole: `border-color 0.2s`, as the CSSOM writes
 * `border-color 0.2s ease`, is also the start of `border-color 0.2s linear`.
 */
const splitTransitions = list => list.split(/,(?![^(]*\))/).map(item => item.trim());

describe('pointerTilt', () => {
  it('leaves the element flat until a pointer hovers it', () => {
    const card = renderCard();

    expect(declaredStyle({ element: card, property: 'transform' })).toBe('');
    expect(declaredStyle({ element: card, property: 'transform', pseudo: ':hover' })).toBe('');
  });

  it('tilts only under a pointer that hovers, for a visitor who did not ask to reduce motion', () => {
    const card = renderCard();

    expect(mediaDeclaringStyle({ element: card, property: 'transform', pseudo: ':hover' })).toEqual(
      [TILT_MEDIA],
    );
  });

  it('rises towards the eye, and turns the side under the pointer forward, flat at first', () => {
    const card = renderCard();

    expect(
      declaredStyle({ element: card, property: 'transform', pseudo: ':hover', media: TILT_MEDIA }),
    ).toBe(
      serializeCssValue({
        property: 'transform',
        value: [
          `perspective(${theme.sizes['tilt-perspective']})`,
          `translateZ(${theme.space[16]})`,
          `rotateX(calc(var(${TILT_Y_PROPERTY}, 0) * ${MAX_TILT_DEG}deg))`,
          `rotateY(calc(var(${TILT_X_PROPERTY}, 0) * -${MAX_TILT_DEG}deg))`,
        ].join(' '),
      }),
    );
  });

  it('follows the pointer without lagging, then settles back like a spring', () => {
    const card = renderCard();

    expect(transition({ card, isHovered: true })).toContain(
      `transform ${theme.durations.follow} ${theme.timingFunctions.decelerate}`,
    );
    expect(transition({ card })).toContain(
      `transform ${theme.durations.settle} ${theme.timingFunctions.spring}`,
    );
  });

  it('keeps the transition of the border color, which a card changes under a pointer', () => {
    const card = renderCard();
    const borderTransition = serializeCssValue({
      property: 'transition',
      value: `border-color ${theme.durations.base} ${theme.timingFunctions.standard}`,
    });

    expect(splitTransitions(transition({ card }))).toContain(borderTransition);
    expect(splitTransitions(transition({ card, isHovered: true }))).toContain(borderTransition);
  });
});

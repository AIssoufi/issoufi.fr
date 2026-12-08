import { th } from '@xstyled/system';
import { css } from 'styled-components';

import {
  FULL_MOTION_QUERY,
  HOVER_POINTER_QUERY,
  MAX_TILT_DEG,
  TILT_X_PROPERTY,
  TILT_Y_PROPERTY,
} from './constants.ts';

/* Transition of the border color, which the cards change under a pointer, kept beside the one of
   the transform, since a transition declaration replaces the whole list */
const borderTransition = css`border-color ${th.duration('base')} ${th.timingFunction('standard')}`;

/* Where the pointer is over the element on each axis, from -1 to 1, which `followPointer` writes:
   the center of the element before it does */
const tiltX = `var(${TILT_X_PROPERTY}, 0)`;
const tiltY = `var(${TILT_Y_PROPERTY}, 0)`;

/* Makes a card or a panel come alive under a pointer that hovers it: it rises towards the eye and
   tilts in 3D, the side under the pointer coming forward, and follows the pointer as it moves.
   Once the pointer leaves, it settles back flat with a small overshoot, like a spring. The side
   under the pointer only grows on screen, so the pointer never falls off the edge that it hovers,
   which would end the hover and make the card flicker. The element follows the pointer with
   `onPointerMove={followPointer}`. It owns the `transition` of the element, which holds the one of
   its border color. A touch screen never tilts it, and neither does a visitor who asked to reduce
   motion */
export const pointerTilt = css`
  transition:
    ${borderTransition},
    transform ${th.duration('settle')} ${th.timingFunction('spring')};

  @media ${HOVER_POINTER_QUERY} and ${FULL_MOTION_QUERY} {
    &:hover {
      transform: perspective(${th.size('tilt-perspective')}) translateZ(${th.space(16)})
        rotateX(calc(${tiltY} * ${MAX_TILT_DEG}deg)) rotateY(calc(${tiltX} * -${MAX_TILT_DEG}deg));
      transition:
        ${borderTransition},
        transform ${th.duration('follow')} ${th.timingFunction('decelerate')};
    }
  }
`;

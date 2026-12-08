import { th } from '@xstyled/system';
import { css } from 'styled-components';

import {
  FORCED_COLORS_QUERY,
  HOVER_POINTER_QUERY,
  SPOTLIGHT_X_PROPERTY,
  SPOTLIGHT_Y_PROPERTY,
} from './constants.ts';

/* Point of the element under the pointer, which `followPointer` writes as the pointer moves over
   it: the center of the element before it does */
const spotlightCenter = `var(${SPOTLIGHT_X_PROPERTY}, 50%) var(${SPOTLIGHT_Y_PROPERTY}, 50%)`;

/* An opaque layer that the mask of the border glow cuts its ring out of: any opaque color works */
const maskLayer = css`linear-gradient(${th.color('background')} 0 0)`;

/* Lights a card or a panel under a pointer that hovers it, with a glow of the accent centered on
   the pointer, which follows it: faint on its fill, under its content, and brighter on its border.
   Two layers of its own, its ::before and ::after, under its content: they must be free, and the
   element must not clip what overflows it (`overflow: hidden`), which would hide the glow of its
   border. The element follows the pointer with `onPointerMove={followPointer}`. A touch screen
   never shows it, and neither does forced colors mode, which draws no glow */
export const pointerSpotlight = css`
  position: relative;
  isolation: isolate;

  &::before,
  &::after {
    content: '';
    position: absolute;
    z-index: ${th.zIndex('behind')};
    border-radius: inherit;
    opacity: 0;
    pointer-events: none;
    transition: opacity ${th.duration('base')} ${th.timingFunction('standard')};
  }

  &::before {
    inset: 0;
    background-image: radial-gradient(
      circle ${th.size('spotlight')} at ${spotlightCenter},
      ${th.color('accent-a10')},
      transparent
    );
  }

  /* A ring as wide as the border, over it */
  &::after {
    inset: calc(-1 * ${th.borderWidth('thin')});
    padding: ${th.borderWidth('thin')};
    background-image: radial-gradient(
      circle ${th.size('spotlight')} at ${spotlightCenter},
      ${th.color('accent-a70')},
      transparent
    );
    mask:
      ${maskLayer} content-box exclude,
      ${maskLayer};
  }

  @media ${HOVER_POINTER_QUERY} {
    &:hover::before,
    &:hover::after {
      opacity: 1;
    }
  }

  @media ${FORCED_COLORS_QUERY} {
    &::before,
    &::after {
      display: none;
    }
  }
`;

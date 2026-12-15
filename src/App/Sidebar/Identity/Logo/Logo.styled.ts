import { th } from '@xstyled/system';
import { css, keyframes, styled } from 'styled-components';

import { FORCED_COLORS_QUERY, FULL_MOTION_QUERY } from '../../../../theme/constants.ts';
import { LOGO_BLINK_COUNT, LOGO_BLINK_CYCLE_MS, LOGO_DOT_LIT_PERCENT } from './constants.ts';

/* Lit for the first part of each blink, then off until its end: with the jump timing, each step
   holds until the next one, with no fade */
const blink = keyframes`
  from {
    opacity: 1;
  }

  ${LOGO_DOT_LIT_PERCENT}%,
  to {
    opacity: 0;
  }
`;

/* A tile like the location badge beside it, smaller on a phone. Forced colors mode removes its
   fill and keeps its border, in a color of its palette */
export const Box = styled.span`
  display: inline-flex;
  flex-shrink: 0;
  width: ${th.size('logo-small')};
  height: ${th.size('logo-small')};
  border: ${th('borders.card')};
  border-radius: ${th.radius('logo')};
  background-color: ${th.color('surface')};

  @media (min-width: ${th('screens.tablet')}) {
    width: ${th.size('logo')};
    height: ${th.size('logo')};
  }
`;

/* Fills the box inside its border. Its blocks are filled, never outlined like the strokes of the
   icons (GlobalStyle) */
export const Mark = styled.svg`
  display: block;
  width: 100%;
  height: 100%;
  stroke: none;
`;

/* Forced colors mode keeps the colors of an SVG, whose light stem would vanish on the light
   background of a light contrast theme: both blocks take the text color of its palette */
const forcedColorsFill = css`
  @media ${FORCED_COLORS_QUERY} {
    fill: currentColor;
  }
`;

interface DotProps {
  $isBlinking: boolean;
}

/* The dot and the stem take the colors of their blocks of LOGO_BLOCKS (src/constants/logo.ts),
   written by name, as the guard of the tokens reads them. The dot blinks a few times, then stays
   lit, as the animation ends on the lit dot of its element; never for a visitor who asked to
   reduce motion */
export const Dot = styled.rect<DotProps>`
  fill: ${th.color('accent-foreground')};
  ${forcedColorsFill}

  ${({ $isBlinking }) =>
    $isBlinking &&
    css`
      @media ${FULL_MOTION_QUERY} {
        animation: ${blink} ${LOGO_BLINK_CYCLE_MS}ms ${th.timingFunction('jump')}
          ${LOGO_BLINK_COUNT};
      }
    `}
`;

export const Stem = styled.rect`
  fill: ${th.color('foreground')};
  ${forcedColorsFill}
`;

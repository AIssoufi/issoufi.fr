import { th } from '@xstyled/system';
import { styled } from 'styled-components';

import { HOVER_POINTER_QUERY } from '../../../../../../theme/constants.ts';
import { fingerTarget } from '../../../../../../theme/targets.styled.ts';

/* A round button in the bottom right corner of the screenshot, over the animation, on a translucent
   dark fill. Smaller than a finger target: an invisible box catches the taps around it. Always
   visible on a touch screen; under a pointer that hovers, it shows while the card around it, the
   list item, is hovered, and while it has the keyboard focus, which reaches it invisible too */
export const Button = styled.button`
  position: absolute;
  right: ${th.space(12)};
  bottom: ${th.space(12)};
  display: flex;
  align-items: center;
  justify-content: center;
  width: ${th.size('animation-button')};
  height: ${th.size('animation-button')};
  padding: 0;
  border: ${th.borderWidth('thin')} solid ${th.color('border-control')};
  border-radius: 50%;
  background-color: ${th.color('background-a72')};
  color: ${th.color('foreground')};
  transition-property: opacity, border-color;
  transition-duration: ${th.duration('base')};
  transition-timing-function: ${th.timingFunction('standard')};

  ${fingerTarget}

  @media ${HOVER_POINTER_QUERY} {
    opacity: 0;

    li:hover &,
    &:focus-visible {
      opacity: 1;
    }

    &:hover {
      border-color: ${th.color('border-control-hover')};
    }
  }

  /* The icon is filled with the color of the text, in forced colors mode too */
  svg {
    width: ${th.size('animation-button-icon')};
    height: ${th.size('animation-button-icon')};
    fill: currentColor;
    stroke: none;
  }
`;

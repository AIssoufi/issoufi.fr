import { th } from '@xstyled/system';
import { styled } from 'styled-components';

import {
  FORCED_COLORS_QUERY,
  HOVER_POINTER_QUERY,
  NO_SCRIPT_QUERY,
} from '../../../../theme/constants.ts';
import { fingerTarget } from '../../../../theme/targets.styled.ts';

/* A row of pills above the cards, which wraps on a narrow phone. Its rows stand apart by more than
   the 3.4 px that the finger targets add above and below a pill, so that no target overlaps
   another */
export const Group = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: ${th.space(8)};
  margin-bottom: ${th.space(22)};

  /* Does nothing without JavaScript, where every card shows */
  @media ${NO_SCRIPT_QUERY} {
    display: none;
  }
`;

/* Number of the projects of a button, dimmer than its name until it is pressed */
export const Count = styled.span`
  color: ${th.color('foreground-muted')};
`;

/* A pill in the mono font, 37 px high as the buttons of the cards, so a finger target grows the
   area that it catches. The pressed one takes the fill and the border of the current job, its text
   and count in the accent */
export const FilterButton = styled.button`
  position: relative;
  display: inline-flex;
  align-items: center;
  gap: ${th.space(8)};
  padding: ${th.space(8)} ${th.space(14)};
  border: ${th.borderWidth('thin')} solid ${th.color('border-control')};
  border-radius: ${th.radius('pill')};
  background-color: transparent;
  color: ${th.color('foreground-secondary')};
  font-family: ${th.font('mono')};
  font-size: ${th.fontSize(12)};
  line-height: ${th.lineHeight(160)};
  cursor: pointer;
  transition-property: border-color, color, background-color;
  transition-duration: ${th.duration('base')};
  transition-timing-function: ${th.timingFunction('standard')};
  ${fingerTarget}

  @media ${HOVER_POINTER_QUERY} {
    &:hover {
      border-color: ${th.color('border-control-hover')};
      color: ${th.color('foreground')};
    }
  }

  /* After the hover, which leaves the pressed button as it is */
  &[aria-pressed='true'] {
    border-color: ${th.color('border-current')};
    background-color: ${th.color('accent-surface')};
    color: ${th.color('accent-foreground')};

    ${Count} {
      color: ${th.color('accent-foreground')};
    }

    /* Forced colors mode removes that fill, and a border of another color stands too little
       apart from the borders of the other pills: it takes the colors of a selection there */
    @media ${FORCED_COLORS_QUERY} {
      forced-color-adjust: none;
      border-color: ${th.color('forced-active')};
      background-color: ${th.color('forced-active')};
      color: ${th.color('forced-active-text')};

      ${Count} {
        color: ${th.color('forced-active-text')};
      }
    }
  }
`;

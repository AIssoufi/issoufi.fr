import { th } from '@xstyled/system';
import { styled } from 'styled-components';

import { FORCED_COLORS_QUERY } from '../../theme/constants.ts';

/* Covers the screen behind the page, which scrolls over it: above the background of the body, under
   everything else. The cards hide it, since they fill their box. A decoration, which forced colors
   mode does without */
export const Canvas = styled.canvas`
  position: fixed;
  inset: 0;
  z-index: ${th.zIndex('behind')};
  display: block;
  width: 100%;
  height: 100%;
  pointer-events: none;

  @media ${FORCED_COLORS_QUERY} {
    display: none;
  }
`;

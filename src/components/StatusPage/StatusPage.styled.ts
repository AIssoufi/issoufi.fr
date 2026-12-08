import { th } from '@xstyled/system';
import { styled } from 'styled-components';

import Page from '../Page/index.ts';

/* The message in the middle of the height that the page fills, with as much room under it as
   above it, so a message taller than the screen is never cut off */
export const StatusPageMain = styled(Page)`
  display: flex;
  flex-direction: column;
  justify-content: center;
  padding-block: ${th.space(56)};

  @media (min-width: ${th('screens.tablet')}) {
    padding-block: ${th.space(72)};
  }

  @media (min-width: ${th('screens.desktop')}) {
    padding-block: ${th.space(88)};
  }
`;

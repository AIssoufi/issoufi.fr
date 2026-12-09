import { th } from '@xstyled/system';
import { styled } from 'styled-components';

import Page from '../../components/Page/index.ts';

/* The sections one under the other, further apart on wider screens; on desktop, the first one
   starts at the height of the identity in the left column */
export const HomePage = styled(Page)`
  display: flex;
  flex-direction: column;
  gap: ${th.space(64)};
  padding-top: ${th.space(56)};

  @media (min-width: ${th('screens.tablet')}) {
    gap: ${th.space(88)};
    padding-top: ${th.space(72)};
  }

  @media (min-width: ${th('screens.desktop')}) {
    gap: ${th.space(104)};
    padding-top: ${th.space(88)};
  }
`;

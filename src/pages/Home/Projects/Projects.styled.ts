import { th } from '@xstyled/system';
import { styled } from 'styled-components';

import List from '../../../components/List/index.ts';

/* The sizes of the screenshots (ProjectCard/constants.ts) read these columns: change both */
export const Cards = styled(List)`
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: ${th.space('card-gap')};

  @media (min-width: ${th('screens.tablet')}) {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
`;

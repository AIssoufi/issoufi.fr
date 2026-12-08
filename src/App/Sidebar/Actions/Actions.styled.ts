import { th } from '@xstyled/system';
import { styled } from 'styled-components';

import ActionLink from '../../../components/ActionLink/index.ts';

/* On a phone, the CV takes a row, and the two profiles share the next one; from tablet up, the
   three buttons follow each other, wrapping when the row is full */
export const Wrapper = styled.div`
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: ${th.space(8)};

  @media (min-width: ${th('screens.tablet')}) {
    display: flex;
    flex-wrap: wrap;
  }
`;

export const CvLink = styled(ActionLink)`
  grid-column: 1 / -1;
`;

import { th } from '@xstyled/system';
import { styled } from 'styled-components';

import ActionLink from '../../../components/ActionLink/index.ts';

/* The three buttons follow each other, wrapping when the row is full. On a phone, the CV takes a
   row, and the two profiles share the next one in equal parts, or take a row each when a larger
   text leaves no room for both */
export const Wrapper = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: ${th.space(8)};
`;

export const ProfileLink = styled(ActionLink)`
  flex: 1 1 0;

  @media (min-width: ${th('screens.tablet')}) {
    flex: none;
  }
`;

export const CvLink = styled(ActionLink)`
  flex: 1 0 100%;

  @media (min-width: ${th('screens.tablet')}) {
    flex: none;
  }
`;

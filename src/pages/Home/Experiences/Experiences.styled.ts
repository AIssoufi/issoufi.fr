import { th } from '@xstyled/system';
import { styled } from 'styled-components';

import List from '../../../components/List/index.ts';

export const Cards = styled(List)`
  display: flex;
  flex-direction: column;
  gap: ${th.space('card-gap')};
`;

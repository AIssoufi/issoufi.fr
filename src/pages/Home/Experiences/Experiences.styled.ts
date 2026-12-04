import styled, { th } from '@xstyled/styled-components';

import ActionLink from '../../../components/ActionLink/index.ts';
import List from '../../../components/List/index.ts';

export const Cards = styled(List)`
  display: flex;
  flex-direction: column;
  gap: ${th.space('card-gap')};
`;

export const FullCvLink = styled(ActionLink)`
  margin-top: ${th.space(28)};
`;

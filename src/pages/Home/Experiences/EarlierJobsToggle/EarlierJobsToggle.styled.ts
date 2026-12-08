import { th } from '@xstyled/system';
import { css, styled } from 'styled-components';

import {
  FULL_MOTION_QUERY,
  HOVER_POINTER_QUERY,
  NO_SCRIPT_QUERY,
} from '../../../../theme/constants.ts';

/* Whether the earlier jobs show, which turns the arrow up */
interface ArrowProps {
  $isExpanded: boolean;
}

/* A pill as wide as its text, which wraps on a narrow phone, with the border of the secondary
   actions. As high as a finger target through its padding: 25.6 px of text, 24 px of padding and
   2 px of border */
export const Button = styled.button`
  display: flex;
  align-items: center;
  gap: ${th.space(10)};
  width: fit-content;
  margin-top: ${th.space(28)};
  padding: ${th.space(12)} ${th.space(20)};
  border: ${th.borderWidth('thin')} solid ${th.color('border-control')};
  border-radius: ${th.radius('pill')};
  background-color: transparent;
  color: ${th.color('foreground')};
  font-size: ${th.fontSize(16)};
  font-weight: ${th.fontWeight('semibold')};
  line-height: ${th.lineHeight(160)};
  text-align: left;
  cursor: pointer;
  transition-property: border-color;
  transition-duration: ${th.duration('base')};
  transition-timing-function: ${th.timingFunction('standard')};

  @media ${HOVER_POINTER_QUERY} {
    &:hover {
      border-color: ${th.color('border-control-hover')};
    }
  }

  /* Does nothing without JavaScript, where every job shows */
  @media ${NO_SCRIPT_QUERY} {
    display: none;
  }
`;

const expandedArrow = css`
  transform: rotate(180deg);
`;

/* Turns up once the jobs show. The turn moves it, so it only eases for those who did not ask to
   reduce motion */
export const Arrow = styled.span<ArrowProps>`
  flex: none;
  display: inline-block;
  color: ${th.color('accent-foreground')};
  ${({ $isExpanded }) => $isExpanded && expandedArrow}

  @media ${FULL_MOTION_QUERY} {
    transition: transform ${th.duration('base')} ${th.timingFunction('standard')};
  }
`;

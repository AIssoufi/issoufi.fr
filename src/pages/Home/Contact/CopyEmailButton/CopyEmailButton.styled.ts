import { th } from '@xstyled/system';
import { css, styled } from 'styled-components';

import { HOVER_POINTER_QUERY } from '../../../../theme/constants.ts';
import { fingerTarget } from '../../../../theme/targets.styled.ts';

/** Props of {@link Button}. */
interface ButtonStyleProps {
  /** Whether the address was just copied, which the button says in the accent color. */
  $isCopied: boolean;
}

/* The accent color for the text, which the icon follows, and a dark olive border, which the hover
   keeps. Back to the usual colors once the button reads "Copy" again */
const copiedButton = css`
  border-color: ${th.color('border-current')};
  color: ${th.color('accent-foreground')};

  @media ${HOVER_POINTER_QUERY} {
    &:hover {
      border-color: ${th.color('border-current')};
    }
  }
`;

/* A pill in the mono font, as the small action links. Lower than a finger target, 37 px: an
   invisible box catches the taps around it, and it is wider than a finger target, so that box
   leaves the email address beside it alone */
export const Button = styled.button<ButtonStyleProps>`
  position: relative;
  display: inline-flex;
  align-items: center;
  gap: ${th.space(8)};
  padding: ${th.space(8)} ${th.space(12)};
  border: ${th.borderWidth('thin')} solid ${th.color('border-control')};
  border-radius: ${th.radius('pill')};
  background-color: transparent;
  color: ${th.color('foreground')};
  font-family: ${th.font('mono')};
  font-size: ${th.fontSize(12)};
  line-height: ${th.lineHeight(160)};
  white-space: nowrap;
  cursor: pointer;
  transition-property: border-color, color;
  transition-duration: ${th.duration('base')};
  transition-timing-function: ${th.timingFunction('standard')};

  @media ${HOVER_POINTER_QUERY} {
    &:hover {
      border-color: ${th.color('border-control-hover')};
    }
  }

  ${fingerTarget}
  ${({ $isCopied }) => $isCopied && copiedButton}

  /* The icon draws in the color of the text, in forced colors mode too */
  svg {
    flex: none;
    width: ${th.size('copy-icon')};
    height: ${th.size('copy-icon')};
    stroke: currentColor;
  }
`;

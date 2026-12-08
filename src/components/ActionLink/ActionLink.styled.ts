import { th } from '@xstyled/system';
import { css, styled } from 'styled-components';

import { HOVER_POINTER_QUERY } from '../../theme/constants.ts';
import { fingerTarget } from '../../theme/targets.styled.ts';
import NewTabLink from '../NewTabLink/index.ts';

/** Looks of an `ActionLink`. */
export type ActionLinkVariant = 'primary' | 'secondary';

/** Sizes of an `ActionLink`. */
export type ActionLinkSize = 'md' | 'sm';

/** Colors of the arrow of an `ActionLink` that opens a new tab. */
export type ArrowTone = 'inherit' | 'accent';

interface ActionLinkStyleProps {
  $variant: ActionLinkVariant;
  $size: ActionLinkSize;
}

/* A lime pill with dark text. Its border, of the same color, shows in forced colors mode, which
   removes the fill */
const primaryLink = css`
  border-color: ${th.color('accent')};
  background-color: ${th.color('accent')};
  color: ${th.color('on-accent')};
  font-weight: ${th.fontWeight('semibold')};

  @media ${HOVER_POINTER_QUERY} {
    &:hover {
      border-color: ${th.color('accent-hover')};
      background-color: ${th.color('accent-hover')};
    }
  }
`;

const secondaryLink = css`
  border-color: ${th.color('border-control')};
  color: ${th.color('foreground')};
  font-weight: ${th.fontWeight('medium')};

  @media ${HOVER_POINTER_QUERY} {
    &:hover {
      border-color: ${th.color('border-control-hover')};
    }
  }
`;

/* In the body font, as high as a finger target through its padding: 22.4 px of text, 20 px of
   padding and 2 px of border */
const mediumLink = css`
  padding: ${th.space(10)} ${th.space(17)};
  font-size: ${th.fontSize(14)};
`;

/* In the mono font, a step lighter than the medium size, as the buttons of the project cards.
   Lower than a finger target: an invisible box catches the taps around it. Its neighbours stand
   beside it, or a row gap away, wider than what that box adds above and below, and it is wider
   than a finger target, so no two boxes overlap */
const smallLink = css<ActionLinkStyleProps>`
  position: relative;
  padding: ${th.space(8)} ${th.space(12)};
  font-family: ${th.font('mono')};
  font-size: ${th.fontSize(12)};
  font-weight: ${({ $variant }) =>
    $variant === 'primary' ? th.fontWeight('medium') : th.fontWeight('regular')};
  ${fingerTarget}
`;

/* A block in the flow of the text rather than a flex box, which would drop the space before the
   arrow */
const actionLinkStyles = css<ActionLinkStyleProps>`
  display: inline-block;
  border-width: ${th.borderWidth('thin')};
  border-style: solid;
  border-radius: ${th.radius('pill')};
  line-height: ${th.lineHeight(160)};
  text-align: center;
  white-space: nowrap;
  ${({ $variant }) => ($variant === 'primary' ? primaryLink : secondaryLink)}
  ${({ $size }) => ($size === 'sm' ? smallLink : mediumLink)}
`;

export const PlainLink = styled.a<ActionLinkStyleProps>`
  ${actionLinkStyles}
`;

export const DownloadLink = styled.a<ActionLinkStyleProps>`
  ${actionLinkStyles}
`;

export const NewTabActionLink = styled(NewTabLink)<ActionLinkStyleProps>`
  ${actionLinkStyles}
`;

/* After a space, which white-space: nowrap keeps on the line of the text */
export const Arrow = styled.span<{ $tone: ArrowTone }>`
  color: ${({ $tone }) => ($tone === 'accent' ? th.color('accent-foreground') : 'inherit')};
`;

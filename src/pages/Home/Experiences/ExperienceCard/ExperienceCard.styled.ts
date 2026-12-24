import { th } from '@xstyled/system';
import { css, styled } from 'styled-components';

import TagList from '../../../../components/TagList/index.ts';
import { HOVER_POINTER_QUERY, NO_SCRIPT_QUERY } from '../../../../theme/constants.ts';
import { pointerSpotlight } from '../../../../theme/spotlight.styled.ts';
import { pointerTilt } from '../../../../theme/tilt.styled.ts';

interface CurrentProps {
  /** Whether this is the current job, in the accent. */
  $isCurrent: boolean;
}

/* Whether the job is an earlier one that the toggle of the section hides */
interface CardProps extends CurrentProps {
  $isFolded: boolean;
}

/* The border of the current job keeps its accent under a pointer */
const currentCardBorder = css`
  border-color: ${th.color('border-current')};
`;

/* The border of the other cards lightens under a pointer */
const otherCardBorder = css`
  border-color: ${th.color('border')};

  @media ${HOVER_POINTER_QUERY} {
    &:hover {
      border-color: ${th.color('border-hover')};
    }
  }
`;

/* Hidden until the toggle of the section shows it, but never without JavaScript, which could not
   show it */
const foldedCard = css`
  display: none;

  @media ${NO_SCRIPT_QUERY} {
    display: block;
  }
`;

export const Card = styled.li<CardProps>`
  display: block;
  padding: ${th.space(20)};
  border-width: ${th.borderWidth('thin')};
  border-style: solid;
  border-radius: ${th.radius('card')};
  background-color: ${th.color('surface')};
  ${pointerSpotlight}
  ${pointerTilt}
  ${({ $isCurrent }) => ($isCurrent ? currentCardBorder : otherCardBorder)}

  @media (min-width: ${th('screens.tablet')}) {
    padding: ${th.space(24)};
  }

  ${({ $isFolded }) => $isFolded && foldedCard}
`;

/* The period on the left and the badge of the current job on the right, above the title. The badge
   goes under the period when a larger text leaves it no room */
export const Meta = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: ${th.space(12)};
  margin-bottom: ${th.space(12)};
`;

export const Period = styled.p<CurrentProps>`
  margin: 0;
  font-family: ${th.font('mono')};
  font-size: ${th.fontSize(12)};
  letter-spacing: ${th.letterSpacing(4)};
  text-transform: uppercase;
  color: ${({ $isCurrent }) =>
    $isCurrent ? th.color('foreground') : th.color('foreground-secondary')};
`;

export const Title = styled.h3`
  margin: 0;
  font-size: ${th.fontSize(17)};
  font-weight: ${th.fontWeight('semibold')};
  line-height: ${th.lineHeight(140)};
  color: ${th.color('foreground')};
`;

export const Company = styled.span`
  color: ${th.color('accent-foreground')};
`;

/* Its transparent border shows in forced colors mode, which removes its fill. It stays on the
   right even without a period, since space-between would put a lone item on the left */
export const Badge = styled.span`
  flex: none;
  margin-left: auto;
  padding: ${th.space(2)} ${th.space(9)};
  border: ${th.borderWidth('thin')} solid transparent;
  border-radius: ${th.radius('pill')};
  background-color: ${th.color('accent-surface')};
  font-family: ${th.font('mono')};
  font-size: ${th.fontSize(12)};
  line-height: ${th.lineHeight(130)};
  color: ${th.color('accent-foreground')};
  white-space: nowrap;
`;

export const Text = styled.p`
  margin: ${th.space(8)} 0 0;
  font-size: ${th.fontSize(15)};
  line-height: ${th.lineHeight(165)};
  color: ${th.color('foreground-secondary')};
`;

export const Technologies = styled(TagList)`
  margin-top: ${th.space(14)};
`;

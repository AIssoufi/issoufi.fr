import styled, { css, th } from '@xstyled/styled-components';

import TagList from '../../../../components/TagList/index.ts';
import { HOVER_POINTER_QUERY } from '../../../../theme/constants.ts';
import { pointerSpotlight } from '../../../../theme/spotlight.styled.ts';

interface CurrentProps {
  $isCurrent: boolean;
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

export const Card = styled.li<CurrentProps>`
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: ${th.space(10)};
  padding: ${th.space(20)};
  border-width: ${th.borderWidth('thin')};
  border-style: solid;
  border-radius: ${th.radius('card')};
  background-color: ${th.color('surface')};
  transition: border-color ${th.duration('base')} ${th.timingFunction('standard')};
  ${pointerSpotlight}
  ${({ $isCurrent }) => ($isCurrent ? currentCardBorder : otherCardBorder)}

  @media (min-width: ${th('screens.tablet')}) {
    grid-template-columns: ${th.size('job-period')} minmax(0, 1fr);
    gap: ${th.space(24)};
    padding: ${th.space(24)};
  }
`;

/* Its top matches the first line of the title, which is larger */
export const Period = styled.p<CurrentProps>`
  margin: 0;
  padding-top: ${th.space(3)};
  font-family: ${th.font('mono')};
  font-size: ${th.fontSize(12)};
  letter-spacing: ${th.letterSpacing(4)};
  text-transform: uppercase;
  color: ${({ $isCurrent }) =>
    $isCurrent ? th.color('foreground') : th.color('foreground-secondary')};
`;

/* Keeps its column, even without a period before it */
export const Body = styled.div`
  grid-column: -2;
`;

export const Title = styled.h3`
  margin: 0;
  font-size: ${th.fontSize(17)};
  font-weight: ${th.fontWeight('semibold')};
  line-height: ${th.lineHeight(140)};
  color: ${th.color('foreground')};
`;

/* The dot before it is a decoration, which screen readers skip */
export const Company = styled.span`
  color: ${th.color('accent-foreground')};

  &::before {
    content: '· ';
    content: '· ' / '';
  }
`;

/* Its transparent border shows in forced colors mode, which removes its fill */
export const Badge = styled.span`
  display: inline-block;
  margin-left: ${th.space(4)};
  padding: 0 ${th.space(8)};
  border: ${th.borderWidth('thin')} solid transparent;
  border-radius: ${th.radius('pill')};
  background-color: ${th.color('accent-surface')};
  font-family: ${th.font('mono')};
  font-size: ${th.fontSize(12)};
  font-weight: ${th.fontWeight('regular')};
  line-height: ${th.lineHeight(160)};
  color: ${th.color('accent-foreground')};
  vertical-align: middle;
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

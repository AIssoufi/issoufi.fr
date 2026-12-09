import { th } from '@xstyled/system';
import { css, styled } from 'styled-components';

import LocalizedLink from '../../LocalizedLink/index.ts';
import { HOVER_POINTER_QUERY } from '../../../theme/constants.ts';

/* At the start of the column of the content, as the sections of the home page */
export const Container = styled.section`
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: ${th.space(16)};
`;

/* A label in the accent, as the numbers of the sections */
export const Code = styled.p`
  margin: 0;
  color: ${th.color('accent-foreground')};
  font-family: ${th.font('mono')};
  font-size: ${th.fontSize(13)};
  font-weight: ${th.fontWeight('medium')};
  letter-spacing: ${th.letterSpacing('label')};
`;

export const Title = styled.h1`
  margin: 0;
  font-family: ${th.font('heading')};
  font-size: ${th.fontSize(38)};
  font-weight: ${th.fontWeight('semibold')};
  line-height: ${th.lineHeight(120)};
  letter-spacing: ${th.letterSpacing('display')};

  @media (min-width: ${th('screens.tablet')}) {
    font-size: ${th.fontSize(52)};
  }
`;

export const Message = styled.p`
  margin: 0;
  max-width: ${th.size('message')};
  color: ${th.color('foreground-secondary')};
  line-height: ${th.lineHeight(160)};
  /* A path or a URL quoted in the message has no space to wrap at, and would widen the page */
  overflow-wrap: anywhere;
`;

/* Outlined pill shared by the home link and the action button, as the secondary links of the
   header: as high as a finger target through its padding */
const pillAction = css`
  margin-top: ${th.space(8)};
  padding: ${th.space(10)} ${th.space(17)};
  border: ${th.borderWidth('thin')} solid ${th.color('border-control')};
  border-radius: ${th.radius('pill')};
  background-color: transparent;
  color: ${th.color('foreground')};
  font-size: ${th.fontSize(14)};
  font-weight: ${th.fontWeight('medium')};
  line-height: ${th.lineHeight(160)};

  @media ${HOVER_POINTER_QUERY} {
    &:hover {
      border-color: ${th.color('border-control-hover')};
    }
  }
`;

export const HomeLink = styled(LocalizedLink)`
  ${pillAction}
`;

export const ActionButton = styled.button`
  ${pillAction}
`;

import { th } from '@xstyled/system';
import { styled } from 'styled-components';

/* The title, then a hairline over the rest of the row, as the sections of the home page: a border
   rather than a fill, which forced colors mode would remove */
export const Heading = styled.h2`
  display: flex;
  align-items: center;
  gap: ${th.space(14)};
  margin: 0 0 ${th.space(20)};
  color: ${th.color('foreground')};
  font-family: ${th.font('mono')};
  font-size: ${th.fontSize(13)};
  font-weight: ${th.fontWeight('medium')};
  letter-spacing: ${th.letterSpacing('label')};
  text-transform: uppercase;

  &::after {
    content: '';
    flex: 1;
    border-top: ${th.borderWidth('thin')} solid ${th.color('border')};
  }
`;

export const Body = styled.div`
  display: flex;
  flex-direction: column;
  gap: ${th.space(16)};
  color: ${th.color('foreground-secondary')};
  font-size: ${th.fontSize(15)};
  line-height: ${th.lineHeight(170)};

  p {
    margin: 0;
  }

  @media (min-width: ${th('screens.tablet')}) {
    font-size: ${th.fontSize(16)};
  }
`;

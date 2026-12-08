import { th } from '@xstyled/system';
import { styled } from 'styled-components';

export const Lead = styled.p`
  margin: 0;
  font-family: ${th.font('heading')};
  font-size: ${th.fontSize(20)};
  font-weight: ${th.fontWeight('medium')};
  line-height: ${th.lineHeight(140)};
  letter-spacing: ${th.letterSpacing('tight')};
  color: ${th.color('foreground')};

  @media (min-width: ${th('screens.tablet')}) {
    font-size: ${th.fontSize(22)};
  }

  @media (min-width: ${th('screens.desktop')}) {
    font-size: ${th.fontSize(24)};
  }
`;

export const Paragraph = styled.p`
  margin: ${th.space(16)} 0 0;
  font-size: ${th.fontSize(15)};
  line-height: ${th.lineHeight(170)};
  color: ${th.color('foreground-secondary')};

  ${Lead} + & {
    margin-top: ${th.space(20)};
  }

  @media (min-width: ${th('screens.tablet')}) {
    font-size: ${th.fontSize(16)};
  }
`;

export const Accent = styled.span`
  color: ${th.color('accent-foreground')};
`;

export const Highlight = styled.span`
  color: ${th.color('foreground')};
`;

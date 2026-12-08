import { th } from '@xstyled/system';
import { styled } from 'styled-components';

/* Under the contact panel, as the mockups place it, with the bottom space of the page */
export const Wrapper = styled.footer`
  margin-top: ${th.space(28)};
  padding-bottom: ${th.space(48)};
  color: ${th.color('foreground-secondary')};
  font-family: ${th.font('mono')};
  font-size: ${th.fontSize(12)};
  line-height: ${th.lineHeight(160)};

  @media (min-width: ${th('screens.tablet')}) {
    padding-bottom: ${th.space(72)};
  }

  @media (min-width: ${th('screens.desktop')}) {
    padding-bottom: ${th.space(96)};
  }
`;

import { th } from '@xstyled/system';
import { styled } from 'styled-components';

import LocalizedLink from '../../components/LocalizedLink/index.ts';
import { HOVER_POINTER_QUERY } from '../../theme/constants.ts';
import { fingerTarget } from '../../theme/targets.styled.ts';

/* Under the contact panel, as the mockups place it, with the bottom space of the page */
export const Wrapper = styled.footer`
  display: flex;
  flex-wrap: wrap;
  gap: ${th.space(12)} ${th.space(20)};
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

/* Underlined, since a color alone would not tell it from the copyright beside it. An invisible box
   catches the taps around it, as it is lower than a finger target */
export const LegalLink = styled(LocalizedLink)`
  position: relative;
  color: inherit;
  text-decoration: underline;
  text-underline-offset: ${th.space(3)};

  @media ${HOVER_POINTER_QUERY} {
    &:hover {
      color: ${th.color('foreground')};
    }
  }

  ${fingerTarget}
`;

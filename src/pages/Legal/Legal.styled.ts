import { th } from '@xstyled/system';
import { css, styled } from 'styled-components';

import NewTabLink from '../../components/NewTabLink/index.ts';
import Page from '../../components/Page/index.ts';
import { HOVER_POINTER_QUERY } from '../../theme/constants.ts';
import { fingerTarget } from '../../theme/targets.styled.ts';

/* Starts at the height of the first section of the home page, so the content does not jump from
   one page to the other */
export const LegalPage = styled(Page)`
  display: flex;
  flex-direction: column;
  gap: ${th.space(40)};
  padding-top: ${th.space(56)};

  @media (min-width: ${th('screens.tablet')}) {
    padding-top: ${th.space(72)};
  }

  @media (min-width: ${th('screens.desktop')}) {
    padding-top: ${th.space(88)};
  }
`;

/* As the titles of the error pages */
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

/* Underlined, since a color alone would not tell it from the text around it. An invisible box
   catches the taps around it, as it is lower than a finger target */
const underlinedLink = css`
  position: relative;
  display: inline-block;
  color: ${th.color('foreground')};
  text-decoration: underline;
  text-decoration-color: ${th.color('accent-foreground')};
  text-decoration-thickness: ${th.borderWidth('thin')};
  text-underline-offset: ${th.space(3)};

  @media ${HOVER_POINTER_QUERY} {
    &:hover {
      color: ${th.color('accent-foreground')};
    }
  }

  ${fingerTarget}
`;

export const EmailLink = styled.a`
  ${underlinedLink}
`;

export const HostPolicyLink = styled(NewTabLink)`
  ${underlinedLink}
`;

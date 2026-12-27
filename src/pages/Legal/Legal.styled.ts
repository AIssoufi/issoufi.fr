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

/* Underlined, since a color alone would not tell it from the text around it */
const underlinedLink = css`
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
`;

/* Alone on its line, or at its end. An invisible box catches the taps around it, as it is lower
   than a finger target */
const standaloneLink = css`
  ${underlinedLink}
  position: relative;
  display: inline-block;
  ${fingerTarget}
`;

export const EmailLink = styled.a`
  ${standaloneLink}
`;

export const HostPolicyLink = styled(NewTabLink)`
  ${standaloneLink}
`;

/* Within a sentence, whose lines it wraps with. The padding catches the taps around each of its
   lines, over a finger target at least, without moving them apart. A whole number of pixels, or
   the text of the link would stand a pixel under that of its sentence */
export const SentenceLink = styled(NewTabLink)`
  ${underlinedLink}
  position: relative;
  padding-block: ${th.space(16)};
`;

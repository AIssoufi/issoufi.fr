import { th } from '@xstyled/system';
import { styled } from 'styled-components';

import { HOVER_POINTER_QUERY } from '../../../theme/constants.ts';
import { pointerSpotlight } from '../../../theme/spotlight.styled.ts';
import { fingerTarget } from '../../../theme/targets.styled.ts';
import { pointerTilt } from '../../../theme/tilt.styled.ts';

/* A faint dot every 20 px over the fill of the cards, a decoration that forced colors mode may
   remove. It lights up under the pointer */
export const Panel = styled.div`
  ${pointerSpotlight}
  ${pointerTilt}
  padding: ${th.space(24)};
  border: ${th('borders.card')};
  border-radius: ${th.radius('panel')};
  background-color: ${th.color('surface')};
  background-image: radial-gradient(
    circle,
    ${th.color('surface-pattern')} ${th.size(1)},
    transparent ${th.size(2)}
  );
  background-size: ${th.space(20)} ${th.space(20)};

  @media (min-width: ${th('screens.tablet')}) {
    padding: ${th.space(36)};
  }
`;

export const Intro = styled.p`
  margin: 0;
  font-size: ${th.fontSize(16)};
  line-height: ${th.lineHeight(160)};
  color: ${th.color('foreground-secondary')};
`;

/* The address, then the copy button on the same line when there is room for both, or under it */
export const EmailRow = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  column-gap: ${th.space(16)};
  row-gap: ${th.space(12)};
  margin-top: ${th.space(12)};
`;

/* Breaks anywhere rather than overflow the panel of a narrow phone. Lower than a finger target on
   a phone, 38 px, so an invisible box catches the taps around it */
export const Email = styled.a`
  position: relative;
  display: inline-block;
  padding-bottom: ${th.space(4)};
  border-bottom: ${th.borderWidth('thick')} solid ${th.color('accent')};
  font-family: ${th.font('heading')};
  font-size: ${th.fontSize(22)};
  font-weight: ${th.fontWeight('semibold')};
  line-height: ${th.lineHeight(140)};
  letter-spacing: ${th.letterSpacing('heading')};
  color: ${th.color('foreground')};
  overflow-wrap: anywhere;
  transition: border-color ${th.duration('base')} ${th.timingFunction('standard')};

  @media ${HOVER_POINTER_QUERY} {
    &:hover {
      border-color: ${th.color('accent-hover')};
    }
  }

  ${fingerTarget}

  @media (min-width: ${th('screens.tablet')}) {
    font-size: ${th.fontSize(30)};
  }

  @media (min-width: ${th('screens.desktop')}) {
    font-size: ${th.fontSize(34)};
  }
`;

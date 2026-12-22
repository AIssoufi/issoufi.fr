import { th } from '@xstyled/system';
import { styled } from 'styled-components';

import LocalizedLink from '../../../components/LocalizedLink/index.ts';
import TagList from '../../../components/TagList/index.ts';
import { fingerTarget } from '../../../theme/targets.styled.ts';

/* The logo and the badge at the start of the row, and what a parent puts beside them at its end,
   on its own row when the column is too narrow for both */
export const LocationRow = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: ${th.space(16)};
`;

/* Keeps the badge beside the logo, even when the end of the row moves to its own row */
export const LogoAndLocation = styled.div`
  display: flex;
  align-items: center;
  gap: ${th.space(12)};
`;

/* As large as the logo, whose corners its focus ring follows. An invisible box catches the taps
   around it, as the logo is smaller than a finger target */
export const HomeLink = styled(LocalizedLink)`
  position: relative;
  display: inline-flex;
  flex-shrink: 0;
  border-radius: ${th.radius('logo')};

  ${fingerTarget}
`;

export const Location = styled.p`
  display: inline-flex;
  align-items: center;
  gap: ${th.space(8)};
  margin: 0;
  padding: ${th.space(5)} ${th.space(11)};
  border: ${th('borders.card')};
  border-radius: ${th.radius('pill')};
  background-color: ${th.color('surface')};
  color: ${th.color('foreground-soft')};
  font-family: ${th.font('mono')};
  font-size: ${th.fontSize(12)};
  line-height: ${th.lineHeight(160)};
`;

/* A decoration, which forced colors mode removes with its fill */
export const Dot = styled.span`
  flex-shrink: 0;
  width: ${th.size('location-dot')};
  height: ${th.size('location-dot')};
  border-radius: ${th.radius('circle')};
  background-color: ${th.color('accent')};
`;

export const Name = styled.p`
  margin: ${th.space(22)} 0 0;
  color: ${th.color('foreground')};
  font-family: ${th.font('heading')};
  font-size: ${th.fontSize(38)};
  font-weight: ${th.fontWeight('semibold')};
  line-height: ${th.lineHeight(100)};
  letter-spacing: ${th.letterSpacing('display')};

  @media (min-width: ${th('screens.tablet')}) {
    font-size: ${th.fontSize(52)};
  }

  @media (min-width: ${th('screens.desktop')}) {
    font-size: ${th.fontSize(60)};
  }
`;

export const Title = styled.p`
  margin: ${th.space(14)} 0 0;
  color: ${th.color('foreground')};
  font-family: ${th.font('heading')};
  font-size: ${th.fontSize(19)};
  font-weight: ${th.fontWeight('medium')};
  line-height: ${th.lineHeight(140)};
  letter-spacing: ${th.letterSpacing('tight')};

  @media (min-width: ${th('screens.tablet')}) {
    font-size: ${th.fontSize(22)};
  }

  @media (min-width: ${th('screens.desktop')}) {
    font-size: ${th.fontSize(24)};
  }
`;

export const Accent = styled.span`
  color: ${th.color('accent-foreground')};
`;

export const Technologies = styled(TagList)`
  margin-top: ${th.space(18)};
`;

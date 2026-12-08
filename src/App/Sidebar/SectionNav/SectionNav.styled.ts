import { th } from '@xstyled/system';
import { css, styled } from 'styled-components';

import List from '../../../components/List/index.ts';
import LocalizedLink from '../../../components/LocalizedLink/index.ts';
import { FORCED_COLORS_QUERY, HOVER_POINTER_QUERY } from '../../../theme/constants.ts';
import { fingerTarget } from '../../../theme/targets.styled.ts';
import { NO_SCRIPT_MOBILE_MEDIA_QUERY } from '../constants.ts';

interface MenuProps {
  $isMenuOpen: boolean;
}

interface ActiveProps {
  $isActive: boolean;
}

/* The menu over the whole screen, below desktop: the links in a column, clear of the burger
   button, which stays above it */
const openMenu = css`
  position: fixed;
  inset: 0;
  z-index: ${th.zIndex('overlay')};
  display: flex;
  flex-direction: column;
  /* Centered while it fits, and from its top once it is higher than the screen, as on a phone
     held sideways, so that scrolling reaches all of it: plain centering would push its top above
     the screen. Browsers without the safe keyword keep the centering */
  justify-content: center;
  justify-content: safe center;
  padding: ${th.space(96)} ${th.space('page')};
  /* A link that the menu scrolls to, as the focus of the keyboard does, stays clear of the burger
     button above and shows whole with its focus ring, never flush with an edge */
  scroll-padding-top: ${th.space(96)};
  scroll-padding-bottom: ${th.space(96)};
  overflow-y: auto;
  /* A scroll that reaches an end of the menu stops there, rather than scrolling the page */
  overscroll-behavior: contain;
  background-color: ${th.color('background-a96')};
  backdrop-filter: ${th('blurs.12')};
  -webkit-backdrop-filter: ${th('blurs.12')};

  @media (min-width: ${th('screens.tablet')}) {
    padding-inline: ${th.space('page-tablet')};
  }

  /* On a screen as low as a phone held sideways, the links start right under the burger button,
     with little room under them, so that they fit without scrolling */
  @media (max-height: ${th('screenHeights.short')}) {
    padding-top: ${th.space(80)};
    padding-bottom: ${th.space(16)};
    scroll-padding-top: ${th.space(80)};
    scroll-padding-bottom: ${th.space(16)};
  }

  /* The burger button stands lower from the tablet breakpoint */
  @media (min-width: ${th('screens.tablet')}) and (max-height: ${th('screenHeights.short')}) {
    padding-top: ${th.space(104)};
    scroll-padding-top: ${th.space(104)};
  }
`;

export const Nav = styled.nav<MenuProps>`
  display: none;
  ${({ $isMenuOpen }) => $isMenuOpen && openMenu}

  /* Opens without JavaScript while the fragment of the URL names it, as the links of the burger
     do (see BurgerMenu) */
  @media ${NO_SCRIPT_MOBILE_MEDIA_QUERY} {
    &:target {
      ${openMenu}
    }
  }

  /* Part of the left column on desktop, whatever the burger button did below */
  @media (min-width: ${th('screens.desktop')}) {
    position: static;
    display: block;
    margin-top: ${th.space(40)};
    padding: 0;
    overflow-y: visible;
    background-color: transparent;
    backdrop-filter: none;
    -webkit-backdrop-filter: none;
  }
`;

export const Links = styled(List)`
  display: flex;
  flex-direction: column;
  gap: ${th.space(4)};
`;

/* The link of the section on screen sits on a card, and the others lighten under a pointer */
const activeLink = css`
  border-color: ${th.color('border')};
  background-color: ${th.color('surface')};
  color: ${th.color('foreground')};

  /* Forced colors mode removes the fill and recolors the borders: the color of a selection still
     marks it */
  @media ${FORCED_COLORS_QUERY} {
    border-color: ${th.color('forced-active')};
  }
`;

const otherLink = css`
  border-color: transparent;
  color: ${th.color('foreground-secondary')};

  @media ${HOVER_POINTER_QUERY} {
    &:hover {
      color: ${th.color('foreground')};
    }
  }
`;

/* 43 px high: a finger target makes up the difference */
export const SectionLink = styled(LocalizedLink)<ActiveProps>`
  position: relative;
  display: flex;
  align-items: center;
  gap: ${th.space(12)};
  padding: ${th.space(10)} ${th.space(14)};
  border-width: ${th.borderWidth('thin')};
  border-style: solid;
  border-radius: ${th.radius('md')};
  font-family: ${th.font('mono')};
  font-size: ${th.fontSize(13)};
  font-weight: ${th.fontWeight('medium')};
  line-height: ${th.lineHeight(160)};
  letter-spacing: ${th.letterSpacing('label')};
  text-transform: uppercase;
  ${({ $isActive }) => ($isActive ? activeLink : otherLink)}
  ${fingerTarget}
`;

export const SectionNumber = styled.span<ActiveProps>`
  color: ${({ $isActive }) => ($isActive ? th.color('accent-foreground') : th.color('foreground-muted'))};
`;

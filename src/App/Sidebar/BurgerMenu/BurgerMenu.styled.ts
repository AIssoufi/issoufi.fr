import { th } from '@xstyled/system';
import { css, styled } from 'styled-components';

import { HOVER_POINTER_QUERY, NO_SCRIPT_QUERY } from '../../../theme/constants.ts';
import { NO_SCRIPT_MOBILE_MEDIA_QUERY } from '../constants.ts';

/* The round button, and the links that stand for it without JavaScript. It stays at the top right
   corner of the screen, where the mockups draw it beside the identity at the top of the page, so
   that it stays at hand down the page; its corner is the one of the padding of the page. Above the
   open menu, which it closes */
const control = css`
  position: fixed;
  top: ${th.space(28)};
  right: ${th.space('page')};
  z-index: ${th.zIndex('header')};
  width: ${th.size('burger-icon')};
  height: ${th.size('burger-icon')};
  border: ${th.borderWidth('thin')} solid ${th.color('border-control')};
  border-radius: ${th.radius('circle')};
  background-color: ${th.color('surface')};
  color: ${th.color('foreground')};

  @media ${HOVER_POINTER_QUERY} {
    &:hover {
      border-color: ${th.color('border-control-hover')};
    }
  }

  @media (min-width: ${th('screens.tablet')}) {
    top: ${th.space(56)};
    right: ${th.space('page-tablet')};
  }
`;

export const Button = styled.button`
  ${control}
  padding: 0;

  /* Does nothing without JavaScript: the links stand for it */
  @media ${NO_SCRIPT_QUERY} {
    display: none;
  }

  /* The section menu is always shown on desktop */
  @media (min-width: ${th('screens.desktop')}) {
    display: none;
  }
`;

/* Shown while the URL does not name the menu, which follows the links in the page */
export const OpenLink = styled.a`
  ${control}
  display: none;

  @media ${NO_SCRIPT_MOBILE_MEDIA_QUERY} {
    display: block;

    &:has(~ :target) {
      display: none;
    }
  }
`;

/* Shown in place of the other link while the URL names the menu, which is then open */
export const CloseLink = styled.a`
  ${control}
  display: none;

  @media ${NO_SCRIPT_MOBILE_MEDIA_QUERY} {
    &:has(~ :target) {
      display: block;
    }
  }
`;

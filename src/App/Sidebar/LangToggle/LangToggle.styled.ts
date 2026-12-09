import { th } from '@xstyled/system';
import { css, styled } from 'styled-components';
import { Link } from 'react-router';

import { HOVER_POINTER_QUERY } from '../../../theme/constants.ts';
import { fingerTargetCenteringOffset, fingerTargetSize } from '../../../theme/targets.styled.ts';

/* Width of the slash between the two links */
const separatorWidth = th.size('language-separator');

/* Offset of an edge placed in the middle of the slash, out of the link */
const halfSeparatorOutside = css`calc(${separatorWidth} / -2)`;

/* In the mono capitals of the section menu of the header, where it sits */
export const Wrapper = styled.div`
  display: inline-flex;
  align-items: baseline;
  color: ${th.color('foreground-secondary')};
  font-family: ${th.font('mono')};
  font-size: ${th.fontSize(13)};
  font-weight: ${th.fontWeight('medium')};
  line-height: ${th.lineHeight(160)};
  letter-spacing: ${th.letterSpacing('label')};
`;

export const Separator = styled.span`
  width: ${separatorWidth};
  text-align: center;
`;

/* The language of the URL is underlined in the accent, the other one dimmer until hovered */
const activeLink = css`
  color: ${th.color('foreground')};
  text-decoration: underline;
  text-decoration-color: ${th.color('accent-foreground')};
  text-decoration-thickness: ${th.borderWidth('thin')};
  text-underline-offset: ${th.space(3)};
`;

const otherLink = css`
  color: ${th.color('foreground-secondary')};

  @media ${HOVER_POINTER_QUERY} {
    &:hover {
      color: ${th.color('foreground')};
    }
  }
`;

/* A router link, since a LocalizedLink keeps the language of the current URL: each of these leads
   to its own. A flex box, which drops the space before the text hidden on screen */
export const LanguageLink = styled(Link)<{ $active: boolean }>`
  position: relative;
  display: inline-flex;
  ${({ $active }) => ($active ? activeLink : otherLink)}

  /* Each link is smaller than a finger target, and too close to the other one for two centered
     targets: an empty box of that size catches the taps of each, from the middle of the slash
     outward */
  &::after {
    content: '';
    position: absolute;
    width: ${fingerTargetSize};
    height: ${fingerTargetSize};
  }

  &:first-of-type::after {
    inset: ${fingerTargetCenteringOffset} ${halfSeparatorOutside} auto auto;
  }

  &:last-of-type::after {
    inset: ${fingerTargetCenteringOffset} auto auto ${halfSeparatorOutside};
  }
`;

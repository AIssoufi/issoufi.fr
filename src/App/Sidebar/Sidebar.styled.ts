import { th } from '@xstyled/system';
import { styled } from 'styled-components';

import Actions from './Actions/index.ts';
import Identity from './Identity/index.ts';
import LangToggle from './LangToggle/index.ts';

/* At the top of the page below desktop. On desktop, a column as high as the screen, which stays in
   place while the sections scroll beside it: the identity, with the language toggle on its first
   row, and the menu at its top, the actions at its bottom. A screen too short for all of it scrolls
   the column, with room on its sides for the focus rings, which its edges would cut */
export const Wrapper = styled.header`
  padding-top: ${th.space(28)};

  @media (min-width: ${th('screens.tablet')}) {
    padding-top: ${th.space(56)};
  }

  @media (min-width: ${th('screens.desktop')}) {
    position: sticky;
    top: 0;
    align-self: start;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    gap: ${th.space(40)};
    height: 100vh;
    margin-inline: ${th.space(-8)};
    padding: ${th.space(88)} ${th.space(8)} ${th.space(64)};
    overflow-y: auto;
  }
`;

/* Leaves the burger button, which sits at its top right corner, room beside the identity */
export const SidebarIdentity = styled(Identity)`
  padding-right: calc(${th.size('burger-icon')} + ${th.space(16)});

  @media (min-width: ${th('screens.desktop')}) {
    padding-right: 0;
  }
`;

export const SidebarActions = styled(Actions)`
  margin-top: ${th.space(24)};

  @media (min-width: ${th('screens.desktop')}) {
    margin-top: 0;
  }
`;

/* At the end of the row of the location badge, beside the burger button below desktop. On desktop,
   as far in from the right edge of the column as the labels of the section menu stand from its
   left edge, inside the padding and the border of their links: the finger target of the last link
   reaches past its text, and the column, which scrolls there, would cut it at its edge */
export const SidebarLangToggle = styled(LangToggle)`
  @media (min-width: ${th('screens.desktop')}) {
    padding-right: calc(${th.space(14)} + ${th.borderWidth('thin')});
  }
`;

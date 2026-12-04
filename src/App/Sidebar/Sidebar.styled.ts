import styled, { th } from '@xstyled/styled-components';

import Identity from './Identity/index.ts';
import LangToggle from './LangToggle/index.ts';

/* At the top of the page below desktop. On desktop, a column as high as the screen, which stays in
   place while the sections scroll beside it: the identity and the menu at its top, the actions and
   the language toggle at its bottom. A screen too short for all of it scrolls the column, with
   room on its sides for the focus rings, which its edges would cut */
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

/* The actions, then the language toggle under them, far enough for the finger target of each link
   of the toggle to stay off the buttons */
export const SidebarEnd = styled.div`
  display: flex;
  flex-direction: column;
  gap: ${th.space(20)};
  margin-top: ${th.space(24)};

  @media (min-width: ${th('screens.desktop')}) {
    margin-top: 0;
  }
`;

/* As wide as its links, which the width of the column would not stretch apart. On desktop, in line
   with the labels of the section menu, inside the padding and the border of its links: the finger
   target of the first link reaches past its text, and the column, which scrolls there, would cut
   it at its edge */
export const SidebarLangToggle = styled(LangToggle)`
  align-self: flex-start;

  @media (min-width: ${th('screens.desktop')}) {
    padding-left: calc(${th.space(14)} + ${th.borderWidth('thin')});
  }
`;

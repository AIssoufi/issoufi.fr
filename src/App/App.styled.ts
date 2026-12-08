import { th } from '@xstyled/system';
import { styled } from 'styled-components';

/* The header above the content below desktop; on desktop, the header in a left column beside the
   content, as wide as the mockups up to the width of the container, centered beyond. At least one
   screen high, so that the footer of a short page stays at the bottom of the screen */
export const WebApp = styled.div`
  display: grid;
  /* A plain 1fr never shrinks below its content, which would widen the page past the screen */
  grid-template-columns: minmax(0, 1fr);
  grid-template-rows: max-content 1fr;
  min-height: 100vh;
  max-width: ${th.size('container')};
  margin: 0 auto;
  padding-inline: ${th.space('page')};

  @media (min-width: ${th('screens.tablet')}) {
    padding-inline: ${th.space('page-tablet')};
  }

  /* A single row, which grows to the height of the screen */
  @media (min-width: ${th('screens.desktop')}) {
    grid-template-columns: ${th.size('sidebar')} minmax(0, 1fr);
    grid-template-rows: none;
    column-gap: ${th.space('sidebar-gap')};
    padding-inline: ${th.space('page-desktop')};
  }
`;

/* The page and the footer under it, which the page pushes to the bottom */
export const Content = styled.div`
  display: flex;
  flex-direction: column;
  min-width: 0;
`;

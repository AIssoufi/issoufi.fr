import styled, { th } from '@xstyled/styled-components';

import TagList from '../../../../components/TagList/index.ts';
import { HOVER_POINTER_QUERY } from '../../../../theme/constants.ts';
import { pointerSpotlight } from '../../../../theme/spotlight.styled.ts';

/* A column, so that its body fills the height of its row. It clips nothing, which would hide the
   glow of its border: its screenshot clips itself */
export const Card = styled.li`
  display: flex;
  flex-direction: column;
  border: ${th('borders.card')};
  border-radius: ${th.radius('card')};
  background-color: ${th.color('surface')};
  transition: border-color ${th.duration('base')} ${th.timingFunction('standard')};
  ${pointerSpotlight}

  @media ${HOVER_POINTER_QUERY} {
    &:hover {
      border-color: ${th.color('border-hover')};
    }
  }
`;

/* The sizes of the screenshots (THUMBNAIL_SIZES) read the width of the card: change both. Clips
   the screenshot to the rounded top corners of the card, inside its border */
export const ThumbnailBox = styled.div`
  height: ${th.size('project-thumbnail')};
  overflow: hidden;
  border-bottom: ${th('borders.card')};
  border-radius: calc(${th.radius('card')} - ${th.borderWidth('thin')})
    calc(${th.radius('card')} - ${th.borderWidth('thin')}) 0 0;
`;

/* Covers its box, cropped from the top of the page that it shows */
export const Thumbnail = styled.img`
  display: block;
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: top;
`;

/* Fills the rest of the card, as tall as the longer card of its row */
export const Body = styled.div`
  display: flex;
  flex-direction: column;
  flex-grow: 1;
  padding: ${th.space(20)};
`;

export const Name = styled.h3`
  margin: 0;
  font-size: ${th.fontSize(17)};
  font-weight: ${th.fontWeight('semibold')};
  line-height: ${th.lineHeight(140)};
  color: ${th.color('foreground')};
`;

export const Type = styled.p`
  margin: ${th.space(2)} 0 0;
  font-size: ${th.fontSize(14)};
  color: ${th.color('foreground-secondary')};
`;

export const Technologies = styled(TagList)`
  margin-top: ${th.space(12)};
`;

/* Sits at the bottom of the card, so that the buttons of a row line up, whatever the length of
   the content above them */
export const Actions = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: ${th.space(8)};
  margin-top: auto;
  padding-top: ${th.space(18)};

  &:empty {
    display: none;
  }
`;

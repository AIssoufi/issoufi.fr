import { th } from '@xstyled/system';
import { css, styled } from 'styled-components';

import TagList from '../../../../components/TagList/index.ts';
import { HOVER_POINTER_QUERY } from '../../../../theme/constants.ts';
import { pointerSpotlight } from '../../../../theme/spotlight.styled.ts';
import { pointerTilt } from '../../../../theme/tilt.styled.ts';
import { THUMBNAIL_ASPECT_RATIO } from './constants.ts';

/* Whether a card is the featured one, as wide as the grid, with more room around its text */
interface FeaturedProps {
  $featured: boolean;
}

/* A column, so that its body fills the height of its row. It clips nothing, which would hide the
   glow of its border: its screenshot clips itself. The featured card spans every column of the
   grid, one on a phone */
export const Card = styled.li<FeaturedProps>`
  display: flex;
  flex-direction: column;
  border: ${th('borders.card')};
  border-radius: ${th.radius('card')};
  background-color: ${th.color('surface')};
  ${pointerSpotlight}
  ${pointerTilt}

  ${({ $featured }) =>
    $featured &&
    css`
      grid-column: 1 / -1;
    `}

  @media ${HOVER_POINTER_QUERY} {
    &:hover {
      border-color: ${th.color('border-hover')};
    }
  }
`;

/* The sizes of the screenshots (THUMBNAIL_SIZES) read the width of the card: change both. Shows
   the 16:10 screenshot whole, and the animation over it, clipped to the rounded top corners of the
   card, inside its border. The ratio sizes the box inside its bottom border, which would otherwise
   take a row of the screenshot */
export const ThumbnailBox = styled.div`
  position: relative;
  box-sizing: content-box;
  aspect-ratio: ${THUMBNAIL_ASPECT_RATIO};
  overflow: hidden;
  border-bottom: ${th('borders.card')};
  border-radius: calc(${th.radius('card')} - ${th.borderWidth('thin')})
    calc(${th.radius('card')} - ${th.borderWidth('thin')}) 0 0;
`;

/* Covers its box, cropped from the top of the page that it shows when its file is not quite
   16:10 */
export const Thumbnail = styled.img`
  display: block;
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: top;
`;

/* Fills the rest of the card, as tall as the longer card of its row */
export const Body = styled.div<FeaturedProps>`
  display: flex;
  flex-direction: column;
  flex-grow: 1;
  padding: ${({ $featured }) => ($featured ? th.space(24) : th.space(20))};
`;

/* The name, then its type on the same line, which wraps under it, with its dot, when the card is
   too narrow */
export const TitleRow = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  column-gap: ${th.space(10)};
  row-gap: ${th.space(2)};
`;

export const Name = styled.h3<FeaturedProps>`
  margin: 0;
  font-size: ${({ $featured }) => ($featured ? th.fontSize(20) : th.fontSize(17))};
  font-weight: ${th.fontWeight('semibold')};
  line-height: ${th.lineHeight(140)};
  color: ${th.color('foreground')};
`;

/* The dot and the type, which never break apart: the dot never ends a line alone */
export const TypeGroup = styled.span`
  display: inline-flex;
  align-items: baseline;
  gap: ${th.space(10)};
`;

/* A middle dot between the name and the type, which screen readers skip */
export const Separator = styled.span`
  font-weight: ${th.fontWeight('bold')};
  color: ${th.color('foreground-muted')};
`;

export const Type = styled.span`
  font-family: ${th.font('mono')};
  font-size: ${th.fontSize(12)};
  letter-spacing: ${th.letterSpacing(4)};
  text-transform: uppercase;
  color: ${th.color('foreground-secondary')};
`;

export const Description = styled.p`
  margin: ${th.space(10)} 0 0;
  font-size: ${th.fontSize(15)};
  line-height: ${th.lineHeight(160)};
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

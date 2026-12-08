import { th } from '@xstyled/system';
import { css, styled } from 'styled-components';

import List from '../List/index.ts';

/** Looks of the tags of a `TagList`. */
export type TagVariant = 'accent' | 'outline';

/* The compact accent tags stand closer together than the outlined ones */
export const Tags = styled(List)<{ $variant: TagVariant }>`
  display: flex;
  flex-wrap: wrap;
  gap: ${({ $variant }) => ($variant === 'outline' ? th.space(6) : th.space(4))};
`;

/* Lime text on a compact dark olive pill, 2 × 8 px around its text with its border. Its
   transparent border shows in forced colors mode, which removes the fill */
const accentTag = css`
  padding: ${th.space(1)} ${th.space(7)};
  border-color: transparent;
  background-color: ${th.color('accent-surface')};
  color: ${th.color('accent-foreground')};
`;

/* Soft text in a gray outline */
const outlineTag = css`
  padding: ${th.space(5)} ${th.space(11)};
  border-color: ${th.color('border-control')};
  color: ${th.color('foreground-soft')};
`;

export const Tag = styled.li<{ $variant: TagVariant }>`
  border-width: ${th.borderWidth('thin')};
  border-style: solid;
  border-radius: ${th.radius('pill')};
  font-family: ${th.font('mono')};
  font-size: ${th.fontSize(12)};
  line-height: ${th.lineHeight(160)};
  ${({ $variant }) => ($variant === 'outline' ? outlineTag : accentTag)}
`;

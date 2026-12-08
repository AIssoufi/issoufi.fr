import type { ReactElement } from 'react';

/** Part of a translation, as `parseRichText` splits it: plain text, or the content of a tag. */
export interface RichTextPart {
  /** Text of the part, without its tags. */
  text: string;
  /** Name of the tag around it, such as `accent`; none for plain text. */
  tag?: string;
  /** Position of the part in the translation, tags included: a key that no other part shares. */
  offset: number;
}

/** Element of each tag of a translation, such as `{ accent: <Accent /> }`. */
export type RichTextTags = Record<string, ReactElement>;

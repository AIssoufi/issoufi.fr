import { isValidElement, type ReactElement } from 'react';

import { RICH_TEXT_TAG_PATTERN } from './constants.ts';
import type { RichTextPart } from './types.ts';

/** Parameters of {@link getTagElement}. */
interface GetTagElementParams {
  /** Element of each tag, as a `RichText` receives them, which may be anything at runtime. */
  tags?: unknown;
  /** Name of the tag to find, such as `accent`. */
  tag?: string;
}

/**
 * Splits a translation into its plain text and the contents of its tags, such as
 * `<accent>senior</accent>`, in order. A tag holds no other tag: an unclosed or nested tag, or a
 * lone `<`, stays as it is in the plain text around it.
 *
 * @param text - Translation to split, which may come from anywhere at runtime.
 * @returns The parts, without empty plain parts; none for an empty text or a value that is not a
 * string.
 *
 * @example
 * parseRichText('Développeur fullstack <accent>senior</accent>');
 * // [
 * //   { text: 'Développeur fullstack ', offset: 0 },
 * //   { text: 'senior', tag: 'accent', offset: 22 },
 * // ]
 */
export const parseRichText = (text: unknown): RichTextPart[] => {
  if (typeof text !== 'string') return [];

  const parts: RichTextPart[] = [];
  let offset = 0;
  for (const match of text.matchAll(RICH_TEXT_TAG_PATTERN)) {
    const [taggedText, tag, content] = match;
    const hasTextBefore = match.index > offset;
    if (hasTextBefore) parts.push({ text: text.slice(offset, match.index), offset });
    parts.push({ text: content, tag, offset: match.index });
    offset = match.index + taggedText.length;
  }
  const hasTextAfter = offset < text.length;
  if (hasTextAfter) parts.push({ text: text.slice(offset), offset });
  return parts;
};

/**
 * Finds the element of a tag among those given to a `RichText`.
 *
 * @returns The element, or `undefined` without a tag, for a tag that has none or whose value is
 * not a React element, for a name of the prototype of an object such as `toString`, and when
 * `tags` is not an object.
 *
 * @example
 * getTagElement({ tags: { accent: <Accent /> }, tag: 'accent' }); // <Accent />
 * getTagElement({ tags: { accent: <Accent /> }, tag: 'highlight' }); // undefined
 */
export const getTagElement = ({ tags, tag }: GetTagElementParams = {}):
  ReactElement | undefined => {
  const isTagGiven =
    typeof tag === 'string' &&
    typeof tags === 'object' &&
    tags !== null &&
    Object.hasOwn(tags, tag);
  if (!isTagGiven) return undefined;

  const element: unknown = (tags as Record<string, unknown>)[tag];
  return isValidElement(element) ? element : undefined;
};

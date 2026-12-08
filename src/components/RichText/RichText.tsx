import { cloneElement, Fragment } from 'react';

import type { RichTextTags } from './types.ts';
import { getTagElement, parseRichText } from './utils.ts';

/** Props of {@link RichText}. */
interface RichTextProps {
  /**
   * Translation, whose tags, such as `<accent>senior</accent>`, set some of its words apart.
   * Nothing renders without one.
   */
  text?: string;
  /**
   * Element of each tag, such as `{ accent: <Accent /> }`, which receives the content of the tag
   * as its children. A tag without one renders its content as plain text, and so does every tag
   * without this prop.
   */
  tags?: RichTextTags;
}

/**
 * Renders a translation that sets some of its words apart with tags, such as the job title
 * `Développeur fullstack <accent>senior</accent>`: each tagged part inside a copy of the element
 * of its tag, the rest as plain text. It replaces the `Trans` component of react-i18next, which
 * weighed 3.7 kB gzip in the first load for these few words; the translation comes from `t`,
 * which already fills in its values and picks its plural.
 *
 * @example
 * <Title>
 *   <RichText text={t('identity.title')} tags={{ accent: <Accent /> }} />
 * </Title>
 */
const RichText = ({ text, tags }: RichTextProps) => (
  <>
    {parseRichText(text).map(({ text: content, tag, offset }) => {
      const element = getTagElement({ tags, tag });
      return element ? (
        cloneElement(element, { key: offset }, content)
      ) : (
        <Fragment key={offset}>{content}</Fragment>
      );
    })}
  </>
);

export default RichText;

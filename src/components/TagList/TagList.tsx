import { listUniqueNonBlankStrings } from '../../utils/strings.ts';
import type { TagVariant } from './TagList.styled.ts';
import { Tag, Tags } from './TagList.styled.ts';

/** Props of {@link TagList}. */
interface TagListProps {
  /**
   * Texts of the tags, in order, such as technologies, as the data gives them: the blank ones and
   * those that are no string are left out, and a repeated one shows once.
   * @default []
   */
  tags?: readonly string[];
  /**
   * Look of the tags: `accent`, lime text on a dark olive pill, as the technologies of a job or a
   * project, or `outline`, soft text in a gray outline, as those of the identity.
   * @default 'accent'
   */
  variant?: TagVariant;
  /** Name of the list for screen readers, such as "Technologies". Left out when empty. */
  label?: string;
  /** Class of the list, so that a parent can place it. */
  className?: string;
}

/**
 * Row of small pill-shaped tags in the mono font, which wraps onto as many lines as needed, such
 * as the technologies of a job or a project. Renders nothing without a tag to show, so a card
 * without technologies shows no empty row. A list for screen readers, which announce its count.
 */
const TagList = ({ tags, variant = 'accent', label, className }: TagListProps) => {
  const shownTags = listUniqueNonBlankStrings(tags);
  if (shownTags.length === 0) return null;

  return (
    <Tags
      aria-label={label || undefined}
      className={className}
      $variant={variant}
    >
      {shownTags.map(tag => (
        <Tag
          key={tag}
          $variant={variant}
        >
          {tag}
        </Tag>
      ))}
    </Tags>
  );
};

export default TagList;

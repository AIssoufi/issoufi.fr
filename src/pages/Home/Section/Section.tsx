import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';

import type { HomeSectionId } from '../../../constants/sections.ts';
import { formatSectionNumber, isHomeSectionId } from '../../../utils/sections.ts';
import { Heading, HeadingRow, SectionNumber, Wrapper } from './Section.styled.ts';

/** Props of {@link Section}. */
interface SectionProps {
  /**
   * Id of the section, its anchor, from which it writes its number and its title. Without an id
   * of a section of the home page, the section is rendered without them, as a plain `section`.
   */
  id?: HomeSectionId;
  /** Content of the section, under its title. */
  children?: ReactNode;
  /** Class of the section, so that a parent can place it. */
  className?: string;
}

/**
 * Section of the home page, the target of its link in the section menu: a `section` named by its
 * `h2`, so a region landmark, which starts with its number in the accent, its title in capitals
 * and a hairline that fills the rest of the row. The number is a decoration, hidden from screen
 * readers, which read the title alone.
 *
 * @example
 * <Section id="about">
 *   <p>…</p>
 * </Section>
 */
const Section = ({ id, children, className }: SectionProps) => {
  const { t } = useTranslation();
  if (!isHomeSectionId(id)) return <Wrapper className={className}>{children}</Wrapper>;

  const headingId = `${id}-title`;

  return (
    <Wrapper
      id={id}
      aria-labelledby={headingId}
      className={className}
    >
      <HeadingRow>
        <SectionNumber aria-hidden="true">{formatSectionNumber(id)}</SectionNumber>
        <Heading id={headingId}>{t(`sections.${id}`)}</Heading>
      </HeadingRow>
      {children}
    </Wrapper>
  );
};

export default Section;

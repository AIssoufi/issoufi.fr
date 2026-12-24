import type { ReactNode } from 'react';

import { Body, Heading } from './LegalSection.styled.ts';

/** Props of {@link LegalSection}. Each one is optional, and not rendered when missing. */
interface LegalSectionProps {
  /** Title of the section, its `h2`. */
  title?: string;
  /** Paragraphs of the section, `<p>` elements that it styles. */
  children?: ReactNode;
}

/**
 * Section of the legal page, such as the host of the site: its title, then its paragraphs. The
 * title looks like those of the sections of the home page, without their number, since no menu
 * lists these.
 *
 * @example
 * <LegalSection title="Hébergeur">
 *   <p>Cloudflare, Inc.</p>
 * </LegalSection>
 */
const LegalSection = ({ title, children }: LegalSectionProps) => (
  <section>
    {title && <Heading>{title}</Heading>}
    <Body>{children}</Body>
  </section>
);

export default LegalSection;

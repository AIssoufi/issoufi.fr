import { useTranslation } from 'react-i18next';

import { useToday } from '../../hooks/useToday/index.ts';
import { Wrapper } from './Footer.styled.ts';

/** Props of {@link Footer}. */
interface FooterProps {
  /** Class name, so that a parent can place the footer with `styled(Footer)`. */
  className?: string;
}

/**
 * Footer of every page, a line in small mono letters: the copyright of the site owner for the
 * current year. The year is the one of the build in the page that the build renders, and the one
 * of the visitor once hydrated (see `useToday`), so it moves on each year without a hydration
 * mismatch. The language toggle sits in the header (see `Sidebar`), which stays on screen on
 * desktop.
 */
const Footer = ({ className }: FooterProps) => {
  const { t } = useTranslation();
  const year = useToday().getFullYear();

  return <Wrapper className={className}>{t('footer.copyright', { year })}</Wrapper>;
};

export default Footer;

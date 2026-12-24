import { useTranslation } from 'react-i18next';
import { useLocation } from 'react-router';

import { useToday } from '../../hooks/useToday/index.ts';
import { getPage, LEGAL_PAGE } from '../../utils/pages.ts';
import { LegalLink, Wrapper } from './Footer.styled.ts';

/** Props of {@link Footer}. */
interface FooterProps {
  /** Class name, so that a parent can place the footer with `styled(Footer)`. */
  className?: string;
}

/**
 * Footer of every page, a line in small mono letters: the copyright of the site owner for the
 * current year, and the link to the legal page beside it, or under it when the line is too narrow
 * for both. On the legal page itself, the link is marked as the current page. The year is the one
 * of the build in the page that the build renders, and the one of the visitor once hydrated (see
 * `useToday`), so it moves on each year without a hydration mismatch. The language toggle sits in
 * the header (see `Sidebar`), which stays on screen on desktop. Must be rendered inside a router.
 */
const Footer = ({ className }: FooterProps) => {
  const { t } = useTranslation();
  const { pathname } = useLocation();
  const isLegalPage = getPage(pathname) === LEGAL_PAGE;
  const year = useToday().getFullYear();

  return (
    <Wrapper className={className}>
      <span>{t('footer.copyright', { year })}</span>
      <LegalLink
        to={LEGAL_PAGE.path}
        aria-current={isLegalPage ? 'page' : undefined}
      >
        {t('footer.legal')}
      </LegalLink>
    </Wrapper>
  );
};

export default Footer;

import { useTranslation } from 'react-i18next';

import { HOME_SECTION_IDS } from '../../../constants/sections.ts';
import { formatSectionNumber } from '../../../utils/sections.ts';
import { Links, Nav, SectionLink, SectionNumber } from './SectionNav.styled.ts';

/** Props of {@link SectionNav}. */
interface SectionNavProps {
  /**
   * `id` of the menu, which the burger button names, and which the fragment of the URL names to
   * open it without JavaScript. Left out when missing or empty.
   */
  id?: string;
  /** Id of the section on screen, whose link the menu marks. None when missing or unknown. */
  activeId?: string;
  /**
   * Whether the burger button opened the menu, which then covers the whole screen below desktop.
   * The menu is always shown on desktop. @default false
   */
  isMenuOpen?: boolean;
  /** Called when a link is clicked, so that the open menu can close. */
  onLinkClick?: () => void;
  /** Class name, so that a parent can place the menu with `styled(SectionNav)`. */
  className?: string;
}

/**
 * Menu of the sections of the home page, in their order: each link shows the number of its
 * section and its title in capitals, and leads to it, from any page and in the language of the
 * current URL (`/#projects`, `/en/#projects`). The link of the section on screen sits on a card
 * with its number in the accent, and screen readers announce it as the current location.
 *
 * On desktop, it sits in the left column, under the identity. Below, it is hidden until the burger
 * button opens it over the whole screen, or until the fragment of the URL names it without
 * JavaScript (see `BurgerMenu`). The numbers are hidden from screen readers, as in the titles of
 * the sections, so that each link is named by its title.
 */
const SectionNav = ({
  id,
  activeId,
  isMenuOpen = false,
  onLinkClick,
  className,
}: SectionNavProps) => {
  const { t } = useTranslation();

  return (
    <Nav
      id={id || undefined}
      aria-label={t('sections.navLabel')}
      className={className}
      $isMenuOpen={isMenuOpen}
    >
      <Links>
        {HOME_SECTION_IDS.map(sectionId => {
          const isActive = sectionId === activeId;

          return (
            <li key={sectionId}>
              <SectionLink
                to={`/#${sectionId}`}
                aria-current={isActive ? 'location' : undefined}
                onClick={onLinkClick}
                $isActive={isActive}
              >
                <SectionNumber
                  aria-hidden="true"
                  $isActive={isActive}
                >
                  {formatSectionNumber(sectionId)}
                </SectionNumber>
                {t(`sections.${sectionId}`)}
              </SectionLink>
            </li>
          );
        })}
      </Links>
    </Nav>
  );
};

export default SectionNav;

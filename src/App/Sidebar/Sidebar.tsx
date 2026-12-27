import { useRef, useState } from 'react';
import { useLocation } from 'react-router';

import { HOME_SECTION_IDS } from '../../constants/sections.ts';
import { useMediaQuery } from '../../hooks/useMediaQuery/index.ts';
import { getPage, HOME_PAGE } from '../../utils/pages.ts';
import BurgerMenu from './BurgerMenu/index.ts';
import { DESKTOP_MEDIA_QUERY, MOBILE_MENU_ID } from './constants.ts';
import { useEscapeKey } from './hooks/useEscapeKey/index.ts';
import { useInertOutside } from './hooks/useInertOutside/index.ts';
import { useScrollLock } from './hooks/useScrollLock/index.ts';
import SectionNav from './SectionNav/index.ts';
import { useActiveSection } from './SectionNav/hooks/useActiveSection/index.ts';
import { SidebarActions, SidebarIdentity, SidebarLangToggle, Wrapper } from './Sidebar.styled.ts';

/** Props of {@link Sidebar}. */
interface SidebarProps {
  /** `data-testid` set on the header element, for tests. */
  testId?: string;
}

/**
 * Header of every page: the identity of the site owner, with the language toggle (see `LangToggle`)
 * at the end of the row of its location badge, the menu of the sections of the home page, then the
 * buttons that download the CV and open the GitHub and LinkedIn profiles. On desktop, it is the
 * left column of the page, as high as the screen, which stays in place while the sections scroll
 * beside it, so the toggle stays on screen. Below, it sits at the top of the page, and the menu
 * hides behind a burger button at the top right corner of the screen, beside the toggle. On the
 * home page, the menu marks the section on screen (see {@link useActiveSection}); elsewhere, it
 * marks none, and the logo leads back to the home page. Must be rendered inside a router.
 *
 * Owns the open state of the menu below desktop, and closes it when one of its links is followed
 * and when the screen grows to the desktop layout, as when a tablet is rotated. The burger button
 * comes before the links in the page, so once a keyboard user opens the menu, the next `Tab`
 * reaches its first link. While open, the menu acts as a modal dialog: the burger stays above it,
 * and the rest of the page is inert, so `Tab` and `Shift+Tab` only reach the burger and the links;
 * the page behind it no longer scrolls (see {@link useScrollLock}), and `Escape` or a click on one
 * of its links closes it and gives the focus back to the burger, rather than leaving it on a
 * hidden link. A link then moves the focus on to its section (see `PageHeadingFocus`).
 *
 * Without JavaScript, every link still works, as the build renders it: below desktop, links in
 * place of the burger open and close the menu through the fragment of the URL (`#menu`, see
 * `BurgerMenu`). The menu is then no dialog: the page behind it stays in the focus order and
 * scrolls.
 */
const Sidebar = ({ testId }: SidebarProps) => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const controlsRef = useRef<HTMLDivElement>(null);
  const burgerRef = useRef<HTMLButtonElement>(null);
  const { pathname } = useLocation();

  const isHomePage = getPage(pathname)?.path === HOME_PAGE.path;
  const activeSectionId = useActiveSection({ ids: HOME_SECTION_IDS, isEnabled: isHomePage });

  const closeMenuOnDesktop = (isDesktopLayout: boolean) => {
    if (isDesktopLayout) setIsMenuOpen(false);
  };
  const isDesktop = useMediaQuery({ query: DESKTOP_MEDIA_QUERY, onChange: closeMenuOnDesktop });

  // The burger is hidden on desktop, where the menu is part of the column: it never covers the
  // page there
  const isMenuCoveringPage = isMenuOpen && !isDesktop;

  // Closing hides the links, and the focus would fall back to the body from a hidden one: the
  // burger takes it back, and a link then moves it on to its section
  const closeMenu = () => {
    setIsMenuOpen(false);
    if (isMenuCoveringPage) burgerRef.current?.focus();
  };

  useInertOutside({ containerRef: controlsRef, isActive: isMenuCoveringPage });
  useEscapeKey({ isActive: isMenuCoveringPage, onEscape: closeMenu });
  useScrollLock({ isActive: isMenuCoveringPage });

  return (
    <Wrapper data-testid={testId}>
      <div>
        <SidebarIdentity
          besideLocation={<SidebarLangToggle />}
          isLogoLink={!isHomePage}
        />
        <div ref={controlsRef}>
          <BurgerMenu
            ref={burgerRef}
            isOpen={isMenuOpen}
            menuId={MOBILE_MENU_ID}
            onOpen={() => setIsMenuOpen(true)}
            onClose={() => setIsMenuOpen(false)}
          />
          <SectionNav
            id={MOBILE_MENU_ID}
            activeId={activeSectionId}
            isMenuOpen={isMenuOpen}
            onLinkClick={closeMenu}
          />
        </div>
      </div>
      <SidebarActions />
    </Wrapper>
  );
};

export default Sidebar;

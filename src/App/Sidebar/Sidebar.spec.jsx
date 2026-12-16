import { act, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';

import { HOME_SECTION_IDS } from '../../constants/sections.ts';
import i18n from '../../i18n/index.ts';
import { declaredStyle, serializeCssValue } from '../../styleTestUtils.js';
import { theme } from '../../theme/index.ts';
import { DESKTOP_MEDIA_QUERY } from './constants.ts';
import Sidebar from './Sidebar.tsx';

/**
 * Renders the header above a page holding a link, which the open menu covers, and the sections of
 * the home page, which the menu leads to.
 */
const renderSidebar = ({ path = '/' } = {}) =>
  render(
    <MemoryRouter initialEntries={[path]}>
      <Sidebar testId="sidebar" />
      <main>
        <a href="/page">Page link</a>
        {HOME_SECTION_IDS.map(id => (
          <section
            key={id}
            id={id}
          />
        ))}
      </main>
    </MemoryRouter>,
  );

/**
 * Replaces `window.matchMedia`, which jsdom lacks, with a screen on the desktop layout or not:
 * every media query matches on desktop. `setDesktop` switches the layout and notifies the
 * listeners, as a resize or a rotation would.
 */
const stubScreen = ({ isDesktop }) => {
  const listeners = new Set();
  const mediaQueryList = {
    matches: isDesktop,
    addEventListener: (_type, listener) => listeners.add(listener),
    removeEventListener: (_type, listener) => listeners.delete(listener),
  };
  vi.stubGlobal('matchMedia', () => mediaQueryList);

  const setDesktop = nextIsDesktop => {
    mediaQueryList.matches = nextIsDesktop;
    act(() => listeners.forEach(listener => listener()));
  };

  return { setDesktop };
};

/** The burger button, whatever its state and language. */
const getBurgerButton = () => screen.getByRole('button', { name: /menu/i });

/** The section menu, found even while closed. */
const getNavigation = () => screen.getByRole('navigation', { hidden: true });

/** The element holding the burger button and the menu, which stay reachable while it is open. */
const getControls = () => getBurgerButton().parentElement;

/** A link of the section menu, found even while the menu is closed. */
const getSectionLink = name => screen.getByRole('link', { name, hidden: true });

/** The link that downloads the CV. */
const getCvLink = () => screen.getByRole('link', { name: 'Télécharger le CV' });

/** The link of the page under the header, covered by the open menu. */
const getPageLink = () => screen.getByRole('link', { name: 'Page link' });

/** Inline overflow of the root element, which locks the page while the menu covers it. */
const getRootOverflow = () => document.documentElement.style.overflow;

/**
 * Elements of the page that the open menu covers: the language toggle and the actions of the
 * header, and the page.
 */
const getCoveredElements = () => [
  screen.getByRole('link', { name: 'EN – English' }),
  getCvLink(),
  getPageLink(),
];

/**
 * Shows the closed menu as the desktop media query does: jsdom ignores the media queries of the
 * styles, so the menu keeps the `display: none` of the layouts below desktop, and jsdom does not
 * focus a link that it hides.
 */
const showDesktopNavigation = () => {
  getNavigation().style.display = 'block';
};

describe('Sidebar', () => {
  afterEach(async () => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
    await act(() => i18n.changeLanguage('fr'));
  });

  it('renders the header without any props', () => {
    render(
      <MemoryRouter>
        <Sidebar />
      </MemoryRouter>,
    );

    expect(screen.getByRole('banner')).toBeInTheDocument();
  });

  it('shows the identity, then the section menu, then the actions', () => {
    renderSidebar();

    const name = screen.getByText('Issoufi ADAM');
    expect(name.compareDocumentPosition(getNavigation())).toBe(Node.DOCUMENT_POSITION_FOLLOWING);
    expect(getNavigation().compareDocumentPosition(getCvLink())).toBe(
      Node.DOCUMENT_POSITION_FOLLOWING,
    );
    expect(screen.getByRole('link', { name: /^GitHub/ })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /^LinkedIn/ })).toBeInTheDocument();
  });

  it('shows the language toggle on the row of the logo and the location badge, before the name and the menu', () => {
    renderSidebar();

    const toggle = within(screen.getByTestId('sidebar')).getByRole('group', { name: 'Langue' });
    const location = screen.getByText('Paris, France');
    // The logo and the badge stand together at the start of the row
    expect(toggle.parentElement).toBe(location.parentElement.parentElement);
    expect(location.compareDocumentPosition(toggle)).toBe(Node.DOCUMENT_POSITION_FOLLOWING);
    expect(toggle.compareDocumentPosition(screen.getByText('Issoufi ADAM'))).toBe(
      Node.DOCUMENT_POSITION_FOLLOWING,
    );
    expect(toggle.compareDocumentPosition(getNavigation())).toBe(Node.DOCUMENT_POSITION_FOLLOWING);
    expect(within(toggle).getByRole('link', { name: 'EN – English' })).toHaveAttribute(
      'href',
      '/en/',
    );
  });

  it('keeps the language toggle out of the menu that the burger button opens', () => {
    renderSidebar();

    const toggle = screen.getByRole('group', { name: 'Langue' });
    expect(getNavigation()).not.toContainElement(toggle);
    expect(getControls()).not.toContainElement(toggle);
  });

  it('keeps the language toggle as far in from the right edge of the column on desktop as the menu labels stand from its left edge, which leaves room for its finger targets', () => {
    renderSidebar();

    const toggle = screen.getByRole('group', { name: 'Langue' });
    expect(declaredStyle({ element: toggle, property: 'padding-right' })).toBe('');
    expect(
      declaredStyle({ element: toggle, property: 'padding-right', media: DESKTOP_MEDIA_QUERY }),
    ).toBe(
      serializeCssValue({
        property: 'padding-right',
        value: `calc(${theme.space[14]} + ${theme.borderWidths.thin})`,
      }),
    );
  });

  it('stays in place as high as the screen on desktop, while the sections scroll', () => {
    renderSidebar();

    const header = screen.getByTestId('sidebar');
    expect(declaredStyle({ element: header, property: 'position' })).toBe('');
    expect(
      declaredStyle({ element: header, property: 'position', media: DESKTOP_MEDIA_QUERY }),
    ).toBe('sticky');
    expect(declaredStyle({ element: header, property: 'height', media: DESKTOP_MEDIA_QUERY })).toBe(
      '100vh',
    );
  });

  describe('current section', () => {
    it('marks the first section on the home page, as the build renders it', () => {
      renderSidebar();

      expect(getSectionLink('À propos')).toHaveAttribute('aria-current', 'location');
    });

    it('marks the first section on the English home page', async () => {
      await act(() => i18n.changeLanguage('en'));
      renderSidebar({ path: '/en/' });

      expect(getSectionLink('About')).toHaveAttribute('aria-current', 'location');
    });

    it('marks no section on another page, which shows none', () => {
      renderSidebar({ path: '/page-inconnue' });

      expect(getNavigation().querySelector('[aria-current]')).toBeNull();
    });
  });

  describe('menu below desktop', () => {
    it('starts closed, with a burger button to open it', () => {
      renderSidebar();

      expect(getBurgerButton()).toHaveAccessibleName('Ouvrir le menu');
      expect(getBurgerButton()).toHaveAttribute('aria-expanded', 'false');
      expect(getNavigation()).not.toBeVisible();
    });

    it('opens over the page with the burger button', async () => {
      renderSidebar();

      await userEvent.click(getBurgerButton());

      expect(getBurgerButton()).toHaveAccessibleName('Fermer le menu');
      expect(getBurgerButton()).toHaveAttribute('aria-expanded', 'true');
      expect(getNavigation()).toBeVisible();
      expect(getComputedStyle(getNavigation()).position).toBe('fixed');
    });

    it('locks the page behind it while open, and lets it scroll again once closed', async () => {
      renderSidebar();
      expect(getRootOverflow()).toBe('');

      await userEvent.click(getBurgerButton());
      expect(getRootOverflow()).toBe('hidden');

      await userEvent.click(getBurgerButton());
      expect(getRootOverflow()).toBe('');
    });

    it('closes when one of its links is clicked, and lets the page scroll again', async () => {
      renderSidebar();

      await userEvent.click(getBurgerButton());
      await userEvent.click(screen.getByRole('link', { name: 'Projets' }));

      expect(getBurgerButton()).toHaveAttribute('aria-expanded', 'false');
      expect(getNavigation()).not.toBeVisible();
      expect(getRootOverflow()).toBe('');
    });

    it('closes when the screen grows to the desktop layout, and stays closed back below', async () => {
      const { setDesktop } = stubScreen({ isDesktop: false });
      renderSidebar();
      await userEvent.click(getBurgerButton());

      setDesktop(true);

      expect(getBurgerButton()).toHaveAttribute('aria-expanded', 'false');
      getCoveredElements().forEach(element => expect(element.closest('[inert]')).toBeNull());
      expect(getRootOverflow()).toBe('');

      setDesktop(false);

      expect(getBurgerButton()).toHaveAttribute('aria-expanded', 'false');
      expect(getNavigation()).not.toBeVisible();
    });

    it('links the burger button to the menu it controls', () => {
      renderSidebar();

      expect(getNavigation().id).toBe('menu');
      expect(getBurgerButton()).toHaveAttribute('aria-controls', 'menu');
    });

    it('leads the link that opens the menu without JavaScript to the fragment of the menu', () => {
      renderSidebar();
      // Hidden while scripts run, so the queries by role and name skip it
      const openLink = getControls().querySelector('a[aria-label="Ouvrir le menu"]');

      expect(openLink).toHaveAttribute('href', '#menu');
      expect(openLink).toHaveAttribute('aria-controls', 'menu');
    });

    it('names the burger button in English', async () => {
      await act(() => i18n.changeLanguage('en'));
      renderSidebar({ path: '/en/' });

      expect(getBurgerButton()).toHaveAccessibleName('Open menu');

      await userEvent.click(getBurgerButton());

      expect(getBurgerButton()).toHaveAccessibleName('Close menu');
    });
  });

  describe('keyboard focus in the open menu', () => {
    it('makes the rest of the page inert while open, and reachable again once closed', async () => {
      renderSidebar();
      getCoveredElements().forEach(element => expect(element.closest('[inert]')).toBeNull());

      await userEvent.click(getBurgerButton());
      getCoveredElements().forEach(element => expect(element.closest('[inert]')).not.toBeNull());
      expect(getControls().closest('[inert]')).toBeNull();

      await userEvent.click(getBurgerButton());
      getCoveredElements().forEach(element => expect(element.closest('[inert]')).toBeNull());
    });

    it('opens with Enter, then goes through every link with Tab', async () => {
      renderSidebar();
      act(() => getBurgerButton().focus());

      await userEvent.keyboard('{Enter}');
      expect(getBurgerButton()).toHaveAttribute('aria-expanded', 'true');

      for (const name of ['À propos', 'Projets', 'Expériences', 'Contact']) {
        await userEvent.tab();
        expect(screen.getByRole('link', { name })).toHaveFocus();
      }
    });

    it('keeps Tab in the menu after the last link, away from the page behind', async () => {
      renderSidebar();
      await userEvent.click(getBurgerButton());
      act(() => screen.getByRole('link', { name: 'Contact' }).focus());

      await userEvent.tab();

      expect(getPageLink()).not.toHaveFocus();
      expect(getCvLink()).not.toHaveFocus();
      expect(getControls()).toContainElement(document.activeElement);
    });

    it('gives the focus back to the burger when a link is chosen with Enter', async () => {
      renderSidebar();
      await userEvent.click(getBurgerButton());
      await userEvent.tab();
      await userEvent.tab();
      expect(screen.getByRole('link', { name: 'Projets' })).toHaveFocus();

      await userEvent.keyboard('{Enter}');

      expect(getBurgerButton()).toHaveAttribute('aria-expanded', 'false');
      expect(getBurgerButton()).toHaveFocus();
    });

    it('closes with Escape and gives the focus back to the burger', async () => {
      renderSidebar();
      await userEvent.click(getBurgerButton());
      await userEvent.tab();
      expect(screen.getByRole('link', { name: 'À propos' })).toHaveFocus();

      await userEvent.keyboard('{Escape}');

      expect(getBurgerButton()).toHaveAttribute('aria-expanded', 'false');
      expect(getBurgerButton()).toHaveFocus();
      expect(getNavigation()).not.toBeVisible();
      getCoveredElements().forEach(element => expect(element.closest('[inert]')).toBeNull());
    });

    it('leaves the focus where it is when Escape is pressed while the menu is closed', async () => {
      renderSidebar();
      act(() => getPageLink().focus());

      await userEvent.keyboard('{Escape}');

      expect(getPageLink()).toHaveFocus();
      expect(getBurgerButton()).toHaveAttribute('aria-expanded', 'false');
    });

    it('leaves the focus on a link chosen on the desktop layout', async () => {
      stubScreen({ isDesktop: true });
      renderSidebar();
      showDesktopNavigation();
      const projectsLink = screen.getByRole('link', { name: 'Projets' });
      act(() => projectsLink.focus());

      await userEvent.keyboard('{Enter}');

      expect(projectsLink).toHaveFocus();
    });

    it('changes nothing on the desktop layout, where the menu is part of the column', async () => {
      stubScreen({ isDesktop: true });
      renderSidebar();
      // The burger is hidden on desktop, but jsdom still lets a click reach it
      await userEvent.click(getBurgerButton());

      getCoveredElements().forEach(element => expect(element.closest('[inert]')).toBeNull());
      expect(getRootOverflow()).toBe('');
      act(() => getPageLink().focus());
      await userEvent.keyboard('{Escape}');
      expect(getPageLink()).toHaveFocus();
    });
  });
});

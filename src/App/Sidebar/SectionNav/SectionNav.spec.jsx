import { act, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';

import i18n from '../../../i18n/index.ts';
import { declaredStyle, mediaDeclaringStyle, serializeCssValue } from '../../../styleTestUtils.js';
import { theme } from '../../../theme/index.ts';
import { FORCED_COLORS_QUERY } from '../../../theme/constants.ts';
import { DESKTOP_MEDIA_QUERY } from '../constants.ts';
import SectionNav from './SectionNav.tsx';

const colorOf = name => serializeCssValue({ property: 'color', value: theme.colors[name] });

/** Renders the menu on a page of the site, the French home unless told otherwise. */
const renderNav = ({ path = '/', ...props } = {}) =>
  render(
    <MemoryRouter initialEntries={[path]}>
      <SectionNav {...props} />
    </MemoryRouter>,
  );

// jsdom ignores the media queries, so the closed menu keeps the display: none of the layouts
// below desktop: the queries include the hidden elements, and read the name of the menu from its
// attribute
const getNav = () => screen.getByRole('navigation', { hidden: true });

const getLink = name => screen.getByRole('link', { name, hidden: true });

describe('SectionNav', () => {
  afterEach(async () => {
    await act(() => i18n.changeLanguage('fr'));
  });

  it('renders the menu without any props', () => {
    renderNav();

    expect(getNav()).toHaveAttribute('aria-label', 'Sections');
  });

  it('links to each section of the home page, in its order', () => {
    renderNav();

    const links = within(getNav()).getAllByRole('link', { hidden: true });
    expect(links.map(link => [link.textContent, link.getAttribute('href')])).toEqual([
      ['01À propos', '/#about'],
      ['02Expériences', '/#experiences'],
      ['03Projets', '/#projects'],
      ['04Contact', '/#contact'],
    ]);
  });

  it('names each link by its title alone, hiding its number from screen readers', () => {
    renderNav();

    expect(getLink('Projets')).toBeInTheDocument();
    expect(screen.getByText('03')).toHaveAttribute('aria-hidden', 'true');
  });

  it('leads to the sections of the English home page from an English page', async () => {
    await act(() => i18n.changeLanguage('en'));
    renderNav({ path: '/en/404' });

    expect(getLink('Experience')).toHaveAttribute('href', '/en/#experiences');
  });

  it('marks the link of the section on screen as the current location', () => {
    renderNav({ activeId: 'projects' });

    const current = getLink('Projets');
    expect(current).toHaveAttribute('aria-current', 'location');
    expect(declaredStyle({ element: current, property: 'background-color' })).toBe(
      colorOf('surface'),
    );
    expect(declaredStyle({ element: screen.getByText('03'), property: 'color' })).toBe(
      colorOf('accent-foreground'),
    );
    expect(
      declaredStyle({ element: current, property: 'border-color', media: FORCED_COLORS_QUERY }),
    ).toBe(serializeCssValue({ property: 'border-color', value: theme.colors['forced-active'] }));
  });

  it('dims the other links and their numbers', () => {
    renderNav({ activeId: 'projects' });

    const other = getLink('Contact');
    expect(other).not.toHaveAttribute('aria-current');
    expect(declaredStyle({ element: other, property: 'color' })).toBe(
      colorOf('foreground-secondary'),
    );
    expect(declaredStyle({ element: screen.getByText('04'), property: 'color' })).toBe(
      colorOf('foreground-muted'),
    );
  });

  it.each([undefined, '', 'menu'])('marks no link for the active id %j', activeId => {
    renderNav({ activeId });

    expect(
      within(getNav())
        .getAllByRole('link', { hidden: true })
        .filter(link => link.hasAttribute('aria-current')),
    ).toEqual([]);
  });

  it('takes the id that the burger button names', () => {
    renderNav({ id: 'menu' });

    expect(getNav()).toHaveAttribute('id', 'menu');
  });

  it('leaves out an empty id', () => {
    renderNav({ id: '' });

    expect(getNav()).not.toHaveAttribute('id');
  });

  it('tells its parent when a link is clicked, so the open menu closes', async () => {
    const onLinkClick = vi.fn();
    renderNav({ onLinkClick });

    await userEvent.click(getLink('Contact'));

    expect(onLinkClick).toHaveBeenCalledTimes(1);
  });

  it('is hidden below desktop until the burger button opens it, and always shown on desktop', () => {
    renderNav();

    expect(declaredStyle({ element: getNav(), property: 'display' })).toBe('none');
    expect(getNav()).not.toBeVisible();
    expect(
      declaredStyle({ element: getNav(), property: 'display', media: DESKTOP_MEDIA_QUERY }),
    ).toBe('block');
  });

  it('covers the whole screen once open, below desktop', () => {
    renderNav({ isMenuOpen: true });

    expect(getNav()).toBeVisible();
    expect(getComputedStyle(getNav()).position).toBe('fixed');
    expect(declaredStyle({ element: getNav(), property: 'background-color' })).toBe(
      colorOf('background-a96'),
    );
    // Part of the left column again on desktop
    expect(
      declaredStyle({ element: getNav(), property: 'position', media: DESKTOP_MEDIA_QUERY }),
    ).toBe('static');
  });

  it('starts its links right under the burger button on a screen as low as a phone held sideways', () => {
    renderNav({ isMenuOpen: true });
    const lowScreenMedia = `(max-height: ${theme.screenHeights.short})`;
    const readPadding = ({ side, media }) =>
      declaredStyle({ element: getNav(), property: `padding-${side}`, media });

    expect(readPadding({ side: 'top', media: lowScreenMedia })).toBe(theme.space[80]);
    expect(readPadding({ side: 'bottom', media: lowScreenMedia })).toBe(theme.space[16]);
    // Under the burger button, which stands lower from the tablet breakpoint
    expect(
      readPadding({
        side: 'top',
        media: `(min-width: ${theme.screens.tablet}) and ${lowScreenMedia}`,
      }),
    ).toBe(theme.space[104]);
  });

  it('keeps a link that it scrolls to clear of the burger button and of its bottom edge', () => {
    renderNav({ isMenuOpen: true });
    const lowScreenMedia = `(max-height: ${theme.screenHeights.short})`;
    const readScrollPadding = ({ side, media }) =>
      declaredStyle({ element: getNav(), property: `scroll-padding-${side}`, media });

    expect(readScrollPadding({ side: 'top' })).toBe(theme.space[96]);
    expect(readScrollPadding({ side: 'bottom' })).toBe(theme.space[96]);
    expect(readScrollPadding({ side: 'top', media: lowScreenMedia })).toBe(theme.space[80]);
    expect(readScrollPadding({ side: 'bottom', media: lowScreenMedia })).toBe(theme.space[16]);
    expect(
      readScrollPadding({
        side: 'top',
        media: `(min-width: ${theme.screens.tablet}) and ${lowScreenMedia}`,
      }),
    ).toBe(theme.space[104]);
  });

  it('opens without JavaScript while the fragment of the URL names it', () => {
    renderNav({ id: 'menu' });

    const noScriptMedia = mediaDeclaringStyle({
      element: getNav(),
      property: 'position',
      pseudo: ':target',
    });
    expect(noScriptMedia).toHaveLength(1);
    expect(noScriptMedia[0]).toContain('scripting');
  });

  it('gives its links a finger target, since they are 43 px high', () => {
    renderNav();

    expect(
      declaredStyle({
        element: getLink('Contact'),
        property: 'position',
        pseudo: '::after',
      }),
    ).toBe('absolute');
  });
});

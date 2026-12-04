import { act, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';

import { HOME_SECTION_IDS } from '../../constants/sections.ts';
import i18n from '../../i18n/index.ts';
import { declaredStyle } from '../../styleTestUtils.js';
import { theme } from '../../theme/index.ts';
import { Home } from './Home.tsx';

/** Media query of the desktop layout. */
const DESKTOP_MEDIA_QUERY = `(min-width: ${theme.screens.desktop})`;

/** Media query of the tablet layout. */
const TABLET_MEDIA_QUERY = `(min-width: ${theme.screens.tablet})`;

const renderHome = (path = '/') =>
  render(
    <MemoryRouter initialEntries={[path]}>
      <Home />
    </MemoryRouter>,
  );

describe('Home', () => {
  afterEach(async () => {
    await act(() => i18n.changeLanguage('fr'));
  });

  it('has a single main landmark and a single level 1 heading', () => {
    renderHome();

    expect(screen.getAllByRole('main')).toHaveLength(1);
    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1);
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(
      'Issoufi ADAM, développeur fullstack senior',
    );
  });

  it('renders the four sections in the order of the menu, each named by its level 2 heading', () => {
    renderHome();

    const sections = screen.getAllByRole('region');
    expect(sections.map(section => section.id)).toEqual([...HOME_SECTION_IDS]);
    expect(sections.map(section => section.getAttribute('aria-labelledby'))).not.toContain(null);
    expect(
      screen.getAllByRole('heading', { level: 2 }).map(heading => heading.textContent),
    ).toEqual(['À propos', 'Expériences', 'Projets', 'Contact']);
  });

  it('writes its texts in English on the English home page', async () => {
    await act(() => i18n.changeLanguage('en'));
    renderHome('/en/');

    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(
      'Issoufi ADAM, senior fullstack developer',
    );
    expect(
      screen.getAllByRole('heading', { level: 2 }).map(heading => heading.textContent),
    ).toEqual(['About', 'Experience', 'Projects', 'Contact']);
  });

  it('spaces the sections further apart on wider screens', () => {
    renderHome();
    const main = screen.getByRole('main');
    const gapAt = media => declaredStyle({ element: main, property: 'gap', media });
    const paddingTopAt = media => declaredStyle({ element: main, property: 'padding-top', media });

    expect([gapAt(), gapAt(TABLET_MEDIA_QUERY), gapAt(DESKTOP_MEDIA_QUERY)]).toEqual([
      theme.space[64],
      theme.space[88],
      theme.space[104],
    ]);
    expect([
      paddingTopAt(),
      paddingTopAt(TABLET_MEDIA_QUERY),
      paddingTopAt(DESKTOP_MEDIA_QUERY),
    ]).toEqual([theme.space[56], theme.space[72], theme.space[88]]);
  });
});

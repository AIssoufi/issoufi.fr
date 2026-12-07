import { act, render, screen, within } from '@testing-library/react';

import i18n from '../../../i18n/index.ts';
import { declaredStyle } from '../../../styleTestUtils.js';
import projectsData from './.data/projects.json';
import Projects from './Projects.tsx';

/** Names of the projects, in the order of their cards. */
const getProjectNames = () =>
  screen.getAllByRole('heading', { level: 3 }).map(heading => heading.textContent);

/** Card of a project, the item of the list that holds the heading of its name. */
const getCardOf = name => screen.getByRole('heading', { level: 3, name }).closest('li');

describe('Projects', () => {
  afterEach(async () => {
    await act(() => i18n.changeLanguage('fr'));
  });

  it('renders the projects section without any props', () => {
    render(<Projects />);

    expect(screen.getByRole('region', { name: 'Projets' })).toHaveAttribute('id', 'projects');
  });

  it('shows the five personal projects, in the order of the data, Fanal first', () => {
    render(<Projects />);

    expect(getProjectNames()).toEqual([
      'Fanal',
      'Jeu d’échecs',
      'Puissance 4',
      'Plugins audio',
      'Calculatrice',
    ]);
  });

  it('gives each project its screenshot and a button for each of its addresses', () => {
    const { container } = render(<Projects />);

    const links = screen.getAllByRole('link').map(link => link.getAttribute('href'));
    expect(container.querySelectorAll('img')).toHaveLength(projectsData.projects.length);
    projectsData.projects.forEach(({ url, githubUrl, designSystemUrl, apiUrl }) => {
      expect(links).toContain(url);
      expect(links).toContain(githubUrl);
      [designSystemUrl, apiUrl].filter(Boolean).forEach(href => expect(links).toContain(href));
    });
    expect(screen.getAllByRole('link', { name: /^Design system/ })).toHaveLength(1);
    expect(screen.getAllByRole('link', { name: /^API/ })).toHaveLength(2);
  });

  it('gives each project its type, its description and its technologies', () => {
    render(<Projects />);

    const chess = getCardOf('Jeu d’échecs');
    const chessData = projectsData.projects.find(({ nameKey }) => nameKey === 'chess');
    expect(within(chess).getByText('Jeu')).toBeInTheDocument();
    expect(within(chess).getByText(/^Jeu d’échecs à deux dans le navigateur/)).toBeInTheDocument();
    expect(
      within(chess).getByRole('list', { name: 'Technologies' }).querySelectorAll('li'),
    ).toHaveLength(chessData.technologies.length);
    expect(within(getCardOf('Fanal')).getByText('SaaS')).toBeInTheDocument();
    expect(within(getCardOf('Plugins audio')).getByText('Catalogue')).toBeInTheDocument();
    expect(within(getCardOf('Calculatrice')).getByText('Outil')).toBeInTheDocument();
  });

  it('features the first project alone, on a card as wide as the grid', () => {
    render(<Projects />);

    const featuredNames = screen
      .getAllByRole('heading', { level: 3 })
      .filter(
        heading =>
          declaredStyle({ element: heading.closest('li'), property: 'grid-column' }) !== '',
      )
      .map(heading => heading.textContent);
    expect(featuredNames).toEqual(['Fanal']);
  });

  it.each(['fr', 'en'])(
    'gives every project the name, the type and the description of its keys, in %s',
    async language => {
      render(<Projects />);
      await act(() => i18n.changeLanguage(language));

      projectsData.projects.forEach(({ nameKey, typeKey, descriptionKey }) => {
        const keys = [
          `projects.names.${nameKey}`,
          `projects.types.${typeKey}`,
          `projects.descriptions.${descriptionKey}`,
        ];
        keys.forEach(key => expect(i18n.exists(key), key).toBe(true));
        const card = getCardOf(i18n.t(keys[0]));
        // The matchers of Testing Library turn a no-break space into a plain one: read the text
        const texts = [...card.querySelectorAll('h3 ~ *, p')].map(({ textContent }) => textContent);
        expect(texts.join(' ')).toContain(i18n.t(keys[1]));
        expect(card.querySelector('p')?.textContent).toBe(i18n.t(keys[2]));
      });
    },
  );

  it('writes its texts in English', async () => {
    render(<Projects />);
    await act(() => i18n.changeLanguage('en'));

    expect(screen.getByRole('region', { name: 'Projects' })).toBeInTheDocument();
    expect(getProjectNames()).toContain('Connect Four');
    expect(getProjectNames()).toContain('Audio plugins');
    expect(within(getCardOf('Connect Four')).getByText('Game')).toBeInTheDocument();
    expect(
      within(getCardOf('Fanal')).getByText(/^A post scheduler for Facebook/),
    ).toBeInTheDocument();
    expect(screen.getAllByRole('link', { name: /^Try it/ })).toHaveLength(5);
  });
});

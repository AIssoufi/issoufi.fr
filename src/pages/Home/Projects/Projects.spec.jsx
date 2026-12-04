import { act, render, screen, within } from '@testing-library/react';

import i18n from '../../../i18n/index.ts';
import projectsData from './.data/projects.json';
import Projects from './Projects.tsx';

/** Names of the projects, in the order of their cards. */
const getProjectNames = () =>
  screen.getAllByRole('heading', { level: 3 }).map(heading => heading.textContent);

describe('Projects', () => {
  afterEach(async () => {
    await act(() => i18n.changeLanguage('fr'));
  });

  it('renders the projects section without any props', () => {
    render(<Projects />);

    expect(screen.getByRole('region', { name: 'Projets' })).toHaveAttribute('id', 'projects');
  });

  it('shows the four personal projects, in the order of the data', () => {
    render(<Projects />);

    expect(getProjectNames()).toEqual([
      'Jeu d’échecs',
      'Puissance 4',
      'Magasin de plugins audio',
      'Calculatrice',
    ]);
  });

  it('gives each project its screenshot, its site and its code', () => {
    const { container } = render(<Projects />);

    expect(container.querySelectorAll('img')).toHaveLength(projectsData.projects.length);
    projectsData.projects.forEach(({ url, githubUrl }) => {
      const links = screen.getAllByRole('link').map(link => link.getAttribute('href'));
      expect(links).toContain(url);
      expect(links).toContain(githubUrl);
    });
  });

  it('gives each project its type and its technologies', () => {
    render(<Projects />);

    const [chess] = screen
      .getAllByRole('heading', { level: 3 })
      .map(heading => heading.closest('li'));
    expect(within(chess).getByText('Application web')).toBeInTheDocument();
    expect(
      within(chess).getByRole('list', { name: 'Technologies' }).querySelectorAll('li'),
    ).toHaveLength(projectsData.projects[0].technologies.length);
  });

  it('writes its texts in English', async () => {
    render(<Projects />);
    await act(() => i18n.changeLanguage('en'));

    expect(screen.getByRole('region', { name: 'Projects' })).toBeInTheDocument();
    expect(getProjectNames()).toContain('Connect Four');
    expect(screen.getAllByRole('link', { name: /^Visit the site/ })).toHaveLength(4);
  });
});

import { render, screen, within } from '@testing-library/react';

import RoleDescription from './RoleDescription.tsx';

/**
 * A role with every part: introduction, bullet points, a project and technologies. It borrows
 * texts from several companies of the data, since no single role has every part.
 */
const ROLE = {
  titleKey: 'exp.sewan.title',
  intro: [
    { key: 'exp.sewan.intro1' },
    { key: 'exp.sewan.introStrong', isStrong: true },
    { key: 'exp.sewan.intro2' },
  ],
  bulletKeys: ['exp.sewan.b1', 'exp.sewan.b2'],
  projects: [
    {
      titleKey: 'exp.beepeers.proj1Title',
      stateKey: 'exp.beepeers.proj1State',
      description: [{ key: 'exp.beepeers.proj1Desc' }],
      bulletKeys: ['exp.beepeers.proj1B2'],
      technologies: ['Vitest'],
    },
  ],
  technologies: ['React.js', 'TypeScript'],
};

describe('RoleDescription', () => {
  it('renders nothing without any props', () => {
    const { container } = render(<RoleDescription />);
    expect(container).toBeEmptyDOMElement();
  });

  it('renders nothing for an empty role', () => {
    const { container } = render(<RoleDescription role={{}} />);
    expect(container).toBeEmptyDOMElement();
  });

  it('writes the introduction, with its strong piece in bold', () => {
    const { container } = render(<RoleDescription role={ROLE} />);

    expect(container).toHaveTextContent(/^Je suis l’un des membres de l’équipe core/);
    expect(container.querySelector('strong')).toHaveTextContent(/^Sophia GO$/);
  });

  it('lists the bullet points of the role, then shows its project', () => {
    render(<RoleDescription role={ROLE} />);

    const [roleBullets, projectBullets] = screen.getAllByRole('list');
    expect(within(roleBullets).getAllByRole('listitem')).toHaveLength(2);
    expect(within(projectBullets).getByRole('listitem')).toHaveTextContent(
      'Réalisation en React, en partie à partir de composants existants',
    );
  });

  it('leaves the technologies of the role to its card, which shows them apart', () => {
    render(<RoleDescription role={ROLE} />);

    expect(screen.queryByText('React.js')).not.toBeInTheDocument();
    expect(screen.queryByText('TypeScript')).not.toBeInTheDocument();
    // The technologies of its projects stay with them
    expect(screen.getByText('Vitest')).toBeInTheDocument();
  });

  it('shows the title, the status, the description and the technologies of each project', () => {
    render(<RoleDescription role={ROLE} />);

    expect(screen.getByText('Dream Nation Festival 2017 : site événementiel')).toBeInTheDocument();
    expect(screen.getByText('Livré dans les délais')).toBeInTheDocument();
    expect(screen.getByText(/^Conception et réalisation du site du festival/)).toBeInTheDocument();
    expect(screen.getByText('Vitest')).toBeInTheDocument();
  });

  it('shows a project without status badge when it has none', () => {
    render(
      <RoleDescription
        role={{ projects: [{ titleKey: 'exp.beepeers.proj1Title', stateKey: 'exp.unknown' }] }}
      />,
    );

    expect(screen.getByText('Dream Nation Festival 2017 : site événementiel')).toBeInTheDocument();
    expect(screen.queryByText('exp.unknown')).not.toBeInTheDocument();
  });

  it('shows every project of the role, in order', () => {
    render(
      <RoleDescription
        role={{
          projects: [
            { titleKey: 'exp.beepeers.proj1Title' },
            // No other project is left in the data: any text can stand for a title
            { titleKey: 'exp.wibilong.b3' },
          ],
        }}
      />,
    );

    expect(screen.getByText('Dream Nation Festival 2017 : site événementiel')).toBeInTheDocument();
    expect(screen.getByText('Écrans React à partir des maquettes produit')).toBeInTheDocument();
  });
});

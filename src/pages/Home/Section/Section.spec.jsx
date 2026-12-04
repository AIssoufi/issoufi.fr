import { render, screen } from '@testing-library/react';

import { HOME_SECTION_IDS } from '../../../constants/sections.ts';
import Section from './Section.tsx';

describe('Section', () => {
  it('renders a plain section without any props', () => {
    const { container } = render(<Section />);

    expect(container.querySelector('section')).toBeInTheDocument();
    expect(screen.queryByRole('heading')).not.toBeInTheDocument();
  });

  it('renders its content under its title', () => {
    render(
      <Section id="about">
        <p>Bonjour</p>
      </Section>,
    );

    expect(screen.getByRole('heading', { level: 2, name: 'À propos' })).toBeInTheDocument();
    expect(screen.getByText('Bonjour')).toBeInTheDocument();
  });

  it.each(HOME_SECTION_IDS.map((id, index) => [id, `0${index + 1}`]))(
    'is a region anchored at %s, named by its title, after its number %s',
    (id, number) => {
      const { container } = render(<Section id={id} />);

      const region = screen.getByRole('region');
      expect(region).toHaveAttribute('id', id);
      expect(region).toHaveAccessibleName(screen.getByRole('heading').textContent);
      expect(container.querySelector('[aria-hidden="true"]')).toHaveTextContent(number);
    },
  );

  it('hides its number from screen readers, which read its title alone', () => {
    render(<Section id="contact" />);

    expect(screen.getByRole('region', { name: 'Contact' })).toBeInTheDocument();
    expect(screen.getByText('04')).toHaveAttribute('aria-hidden', 'true');
  });

  it('renders its content alone for an id of no section of the page', () => {
    render(<Section id="skills">Contenu</Section>);

    expect(screen.queryByRole('heading')).not.toBeInTheDocument();
    expect(screen.queryByRole('region')).not.toBeInTheDocument();
    expect(screen.getByText('Contenu')).not.toHaveAttribute('id');
  });
});

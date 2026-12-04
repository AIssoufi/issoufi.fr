import { fireEvent, render, screen } from '@testing-library/react';

import List from '../../../../components/List/index.ts';
import { declaredStyle, serializeCssValue } from '../../../../styleTestUtils.js';
import {
  FULL_MOTION_QUERY,
  HOVER_POINTER_QUERY,
  SPOTLIGHT_X_PROPERTY,
  SPOTLIGHT_Y_PROPERTY,
  TILT_X_PROPERTY,
  TILT_Y_PROPERTY,
} from '../../../../theme/constants.ts';
import { theme } from '../../../../theme/index.ts';
import ExperienceCard from './ExperienceCard.tsx';

const colorOf = ({ property = 'color', name }) =>
  serializeCssValue({ property, value: theme.colors[name] });

/** Renders a card in a list, as the experiences section does. */
const renderCard = props =>
  render(
    <List>
      <ExperienceCard {...props} />
    </List>,
  );

/** The card, the item of the list that holds the heading of the job. */
const getCard = () => screen.getByRole('heading', { level: 3 }).closest('li');

const SEWAN = {
  title: 'Développeur fullstack senior',
  company: 'Sewan Groupe',
  text: 'Équipe core de Sophia GO.',
  period: '2021 à aujourd’hui',
  technologies: ['Node.js', 'React'],
};

describe('ExperienceCard', () => {
  it('renders an empty item without any props', () => {
    renderCard();

    expect(screen.getByRole('listitem')).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 3 })).toHaveTextContent('');
  });

  it('renders the years, the title, the company, the text and the technologies of a job', () => {
    renderCard(SEWAN);

    expect(screen.getByText('2021 à aujourd’hui')).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 3 })).toHaveTextContent(
      'Développeur fullstack senior Sewan Groupe',
    );
    expect(screen.getByText('Équipe core de Sophia GO.')).toBeInTheDocument();
    expect(screen.getByRole('list', { name: 'Technologies' }).querySelectorAll('li')).toHaveLength(
      2,
    );
  });

  it('writes the company in the accent, after a dot that screen readers skip', () => {
    renderCard(SEWAN);

    const company = screen.getByText('Sewan Groupe');
    expect(declaredStyle({ element: company, property: 'color' })).toBe(
      colorOf({ name: 'accent-foreground' }),
    );
    expect(declaredStyle({ element: company, property: 'content', pseudo: '::before' })).toMatch(
      /^['"]· ['"] ?\/ ?['"]['"]$/,
    );
  });

  it('marks the current job with a badge, an accent border and its years in the main color', () => {
    renderCard({ ...SEWAN, isCurrent: true });

    expect(screen.getByRole('heading', { level: 3 })).toHaveTextContent(/Sewan Groupe En poste$/);
    expect(declaredStyle({ element: getCard(), property: 'border-color' })).toBe(
      colorOf({ property: 'border-color', name: 'border-current' }),
    );
    expect(declaredStyle({ element: screen.getByText(SEWAN.period), property: 'color' })).toBe(
      colorOf({ name: 'foreground' }),
    );
  });

  it('shows no badge on a past job, whose border lightens under a pointer that hovers it', () => {
    renderCard(SEWAN);

    const card = getCard();
    expect(screen.queryByText('En poste')).not.toBeInTheDocument();
    expect(declaredStyle({ element: card, property: 'border-color' })).toBe(
      colorOf({ property: 'border-color', name: 'border' }),
    );
    expect(
      declaredStyle({
        element: card,
        property: 'border-color',
        pseudo: ':hover',
        media: HOVER_POINTER_QUERY,
      }),
    ).toBe(colorOf({ property: 'border-color', name: 'border-hover' }));
    expect(declaredStyle({ element: screen.getByText(SEWAN.period), property: 'color' })).toBe(
      colorOf({ name: 'foreground-secondary' }),
    );
  });

  it.each([
    ['a blank period', { period: ' ' }, '2021 à aujourd’hui'],
    ['a blank text', { text: '' }, 'Équipe core de Sophia GO.'],
    ['no technologies', { technologies: [] }, 'Node.js'],
  ])('leaves out what is missing: %s', (_, override, missingText) => {
    renderCard({ ...SEWAN, ...override });

    expect(screen.queryByText(missingText)).not.toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 3 })).toBeInTheDocument();
  });

  it('writes the title alone without a company', () => {
    renderCard({ ...SEWAN, company: '' });

    expect(screen.getByRole('heading', { level: 3 })).toHaveTextContent(
      /^Développeur fullstack senior$/,
    );
  });

  it('lights up under the pointer, around the point that it hovers', () => {
    renderCard(SEWAN);
    const card = getCard();

    fireEvent.pointerMove(card, { clientX: 120, clientY: 40 });

    expect(card.style.getPropertyValue(SPOTLIGHT_X_PROPERTY)).toBe('120px');
    expect(card.style.getPropertyValue(SPOTLIGHT_Y_PROPERTY)).toBe('40px');
    expect(
      declaredStyle({
        element: card,
        property: 'opacity',
        pseudo: ':hover::before',
        media: HOVER_POINTER_QUERY,
      }),
    ).toBe('1');
  });

  it('tilts towards the point under the pointer, and keeps the transition of its border', () => {
    renderCard(SEWAN);
    const card = getCard();
    vi.spyOn(card, 'getBoundingClientRect').mockReturnValue(
      DOMRect.fromRect({ width: 400, height: 200 }),
    );

    fireEvent.pointerMove(card, { clientX: 300, clientY: 50 });

    expect(card.style.getPropertyValue(TILT_X_PROPERTY)).toBe('0.5');
    expect(card.style.getPropertyValue(TILT_Y_PROPERTY)).toBe('-0.5');
    expect(
      declaredStyle({
        element: card,
        property: 'transform',
        pseudo: ':hover',
        media: `${HOVER_POINTER_QUERY} and ${FULL_MOTION_QUERY}`,
      }),
    ).toContain(`rotateY(calc(var(${TILT_X_PROPERTY}, 0)`);
    expect(declaredStyle({ element: card, property: 'transition' })).toContain('border-color');
  });
});

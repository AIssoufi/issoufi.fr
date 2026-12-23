import { act, fireEvent, render, screen, within } from '@testing-library/react';

import List from '../../../../components/List/index.ts';
import i18n from '../../../../i18n/index.ts';
import { declaredStyle, serializeCssValue } from '../../../../styleTestUtils.js';
import {
  FULL_MOTION_QUERY,
  HOVER_POINTER_QUERY,
  NO_SCRIPT_QUERY,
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
  afterEach(async () => {
    await act(() => i18n.changeLanguage('fr'));
  });

  it('renders an empty item without any props', () => {
    renderCard();

    expect(screen.getByRole('listitem')).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 3 })).toHaveTextContent('');
  });

  it('renders the years, the title, the company, the text and the technologies of a job', () => {
    renderCard(SEWAN);

    expect(screen.getByText('2021 à aujourd’hui')).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 3 })).toHaveTextContent(
      'Sewan Groupe · Développeur fullstack senior',
    );
    expect(screen.getByText('Équipe core de Sophia GO.')).toBeInTheDocument();
    expect(screen.getByRole('list', { name: 'Technologies' }).querySelectorAll('li')).toHaveLength(
      2,
    );
  });

  it('writes the company first in the accent, then a dot that screen readers skip, then the job', () => {
    renderCard(SEWAN);

    const heading = screen.getByRole('heading', {
      level: 3,
      name: 'Sewan Groupe Développeur fullstack senior',
    });
    const company = screen.getByText('Sewan Groupe');
    expect(heading.firstChild).toBe(company);
    expect(declaredStyle({ element: company, property: 'color' })).toBe(
      colorOf({ name: 'accent-foreground' }),
    );
    expect(declaredStyle({ element: company, property: 'color' })).not.toBe(
      declaredStyle({ element: heading, property: 'color' }),
    );
    // The no-break space keeps the dot at the end of the company, never at the start of a line. It
    // sits out of the hidden dot, or Chromium glues the company to the job in the heading's name
    const space = company.nextSibling;
    expect(space.nodeType).toBe(Node.TEXT_NODE);
    expect(space.textContent).toBe('\u00a0');
    const separator = space.nextSibling;
    expect(separator).toHaveAttribute('aria-hidden', 'true');
    expect(separator.textContent).toBe('·');
  });

  it('marks the current job with a badge, an accent border and its years in the main color', () => {
    renderCard({ ...SEWAN, isCurrent: true });

    const badge = screen.getByText('En poste');
    expect(badge.parentElement).toContainElement(screen.getByText(SEWAN.period));
    expect(badge.previousSibling).toBe(screen.getByText(SEWAN.period));
    expect(screen.getByRole('heading', { level: 3 })).not.toContainElement(badge);
    expect(declaredStyle({ element: getCard(), property: 'border-color' })).toBe(
      colorOf({ property: 'border-color', name: 'border-current' }),
    );
    expect(declaredStyle({ element: screen.getByText(SEWAN.period), property: 'color' })).toBe(
      colorOf({ name: 'foreground' }),
    );
  });

  it('ends the title of the current job with its badge, for screen readers only', () => {
    renderCard({ ...SEWAN, isCurrent: true });

    const heading = screen.getByRole('heading', { level: 3 });
    // Like Chromium and Safari, jsdom puts a space before a text hidden out of the flow
    // (ISF-590-E1)
    expect(heading).toHaveAccessibleName('Sewan Groupe Développeur fullstack senior , en poste');
    const suffix = within(heading).getByText(', en poste');
    expect(heading.lastElementChild).toBe(suffix);
    expect(declaredStyle({ element: suffix, property: 'clip-path' })).toBe('inset(50%)');
    expect(declaredStyle({ element: suffix, property: 'position' })).toBe('absolute');
  });

  it('says a past job is current in no title', () => {
    renderCard(SEWAN);

    expect(screen.getByRole('heading', { level: 3 })).toHaveAccessibleName(
      'Sewan Groupe Développeur fullstack senior',
    );
    expect(screen.queryByText(', en poste')).not.toBeInTheDocument();
  });

  it('writes the badge and the end of the title of the current job in English', async () => {
    renderCard({ ...SEWAN, title: 'Senior full stack developer', isCurrent: true });
    await act(() => i18n.changeLanguage('en'));

    expect(screen.getByText('Current')).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 3 })).toHaveAccessibleName(
      'Sewan Groupe Senior full stack developer , current',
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

  it('writes the company alone, without a dot, without a title', () => {
    renderCard({ ...SEWAN, title: ' ' });

    expect(screen.getByRole('heading', { level: 3 }).textContent.trim()).toBe('Sewan Groupe');
  });

  it('keeps the badge of the current job on the right without a period', () => {
    renderCard({ ...SEWAN, period: '', isCurrent: true });

    const badge = screen.getByText('En poste');
    expect(badge.parentElement.children).toHaveLength(1);
    expect(declaredStyle({ element: badge, property: 'margin-left' })).toBe('auto');
  });

  it('lets the badge go under the period when a larger text leaves it no room', () => {
    renderCard({ ...SEWAN, isCurrent: true });

    const row = screen.getByText('En poste').parentElement;
    expect(declaredStyle({ element: row, property: 'flex-wrap' })).toBe('wrap');
  });

  it('draws no row above the title without a period on a past job', () => {
    renderCard({ ...SEWAN, period: '' });

    expect(getCard().firstElementChild).toBe(screen.getByRole('heading', { level: 3 }));
  });

  it('shows a job that is not folded', () => {
    renderCard(SEWAN);

    expect(declaredStyle({ element: getCard(), property: 'display' })).toBe('block');
  });

  it('hides a folded job, but not without JavaScript, which could not show it', () => {
    renderCard({ ...SEWAN, isFolded: true });
    const card = screen.getByRole('heading', { level: 3, hidden: true }).closest('li');

    expect(screen.queryByRole('heading', { level: 3 })).not.toBeInTheDocument();
    expect(declaredStyle({ element: card, property: 'display' })).toBe('none');
    expect(declaredStyle({ element: card, property: 'display', media: NO_SCRIPT_QUERY })).toBe(
      'block',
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

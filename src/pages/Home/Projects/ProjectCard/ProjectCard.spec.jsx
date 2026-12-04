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
import { THUMBNAIL_SIZES } from './constants.ts';
import ProjectCard from './ProjectCard.tsx';

/** Renders a card in a list, as the projects section does. */
const renderCard = props =>
  render(
    <List>
      <ProjectCard {...props} />
    </List>,
  );

const CHESS = {
  name: 'Jeu d’échecs',
  type: 'Application web',
  thumbnails: [
    { url: '/chess-480.webp', width: 480, height: 300 },
    { url: '/chess-960.webp', width: 960, height: 600 },
  ],
  url: 'https://chess.issoufi.fr/',
  githubUrl: 'https://github.com/AIssoufi/chess',
  technologies: ['JavaScript', 'Gulp'],
};

/** The card, the item of the list that holds the heading of the project. */
const getCard = () => screen.getByRole('heading', { level: 3 }).closest('li');

describe('ProjectCard', () => {
  it('renders an empty item without any props', () => {
    const { container } = renderCard();

    expect(screen.getByRole('heading', { level: 3 })).toHaveTextContent('');
    expect(screen.queryByRole('link')).not.toBeInTheDocument();
    expect(container.querySelector('img')).not.toBeInTheDocument();
  });

  it('renders the name, the type and the technologies of a project', () => {
    renderCard(CHESS);

    expect(screen.getByRole('heading', { level: 3, name: 'Jeu d’échecs' })).toBeInTheDocument();
    expect(screen.getByText('Application web')).toBeInTheDocument();
    expect(screen.getByRole('list', { name: 'Technologies' }).querySelectorAll('li')).toHaveLength(
      2,
    );
  });

  it('draws its screenshot as a decoration, from the file that the width of the card needs', () => {
    const { container } = renderCard(CHESS);

    const thumbnail = container.querySelector('img');
    expect(thumbnail).toHaveAttribute('alt', '');
    expect(thumbnail).toHaveAttribute('src', '/chess-960.webp');
    expect(thumbnail).toHaveAttribute('srcset', '/chess-480.webp 480w, /chess-960.webp 960w');
    expect(thumbnail).toHaveAttribute('sizes', THUMBNAIL_SIZES);
    expect(thumbnail).toHaveAttribute('loading', 'lazy');
    expect(thumbnail).toHaveAttribute('width', '960');
    expect(thumbnail).toHaveAttribute('height', '600');
  });

  it('clips its screenshot to its corners, and nothing else, so that its border can glow', () => {
    const { container } = renderCard(CHESS);

    const thumbnailBox = container.querySelector('img').parentElement;
    expect(declaredStyle({ element: getCard(), property: 'overflow' })).toBe('');
    expect(declaredStyle({ element: thumbnailBox, property: 'overflow' })).toBe('hidden');
    const innerRadius = `calc(${theme.radii.card} - ${theme.borderWidths.thin})`;
    expect(declaredStyle({ element: thumbnailBox, property: 'border-radius' })).toBe(
      `${innerRadius} ${innerRadius} 0 0`,
    );
  });

  it('opens the project and its code in a new tab, buttons named after the project', () => {
    renderCard(CHESS);

    expect(
      screen.getByRole('link', { name: 'Voir le site, Jeu d’échecs (nouvel onglet)' }),
    ).toHaveAttribute('href', CHESS.url);
    expect(
      screen.getByRole('link', { name: 'GitHub, Jeu d’échecs (nouvel onglet)' }),
    ).toHaveAttribute('href', CHESS.githubUrl);
  });

  it('draws the button of the site in the accent, the one of the code outlined', () => {
    renderCard(CHESS);

    const [site, code] = screen.getAllByRole('link');
    expect(declaredStyle({ element: site, property: 'background-color' })).toBe(
      serializeCssValue({ property: 'background-color', value: theme.colors.accent }),
    );
    expect(declaredStyle({ element: code, property: 'background-color' })).toBe('');
  });

  it('lightens its border under a pointer that hovers it', () => {
    renderCard(CHESS);

    expect(
      declaredStyle({
        element: getCard(),
        property: 'border-color',
        pseudo: ':hover',
        media: HOVER_POINTER_QUERY,
      }),
    ).toBe(serializeCssValue({ property: 'border-color', value: theme.colors['border-hover'] }));
  });

  it.each([
    ['a site', { url: '' }, /^Voir le site/],
    ['a code', { githubUrl: ' ' }, /^GitHub/],
  ])('leaves out the button of %s without its address', (_, override, name) => {
    renderCard({ ...CHESS, ...override });

    expect(screen.queryByRole('link', { name })).not.toBeInTheDocument();
    expect(screen.getAllByRole('link')).toHaveLength(1);
  });

  it.each([
    ['no files', []],
    ['files without a URL', [{ width: 480, height: 300 }]],
    ['no list', 'chess.webp'],
  ])('draws no screenshot for %s', (_, thumbnails) => {
    const { container } = renderCard({ ...CHESS, thumbnails });

    expect(container.querySelector('img')).not.toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 3 })).toBeInTheDocument();
  });

  it('names the buttons by their text alone without a project name', () => {
    renderCard({ ...CHESS, name: '' });

    expect(screen.getByRole('link', { name: 'Voir le site (nouvel onglet)' })).toBeInTheDocument();
  });

  it('lights up under the pointer, around the point that it hovers', () => {
    renderCard(CHESS);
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
    renderCard(CHESS);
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

import { act, fireEvent, render, screen } from '@testing-library/react';

import List from '../../../../components/List/index.ts';
import { stubIntersectionObserver } from '../../../../intersectionObserverTestUtils.ts';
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
import { FEATURED_THUMBNAIL_SIZES, THUMBNAIL_ASPECT_RATIO, THUMBNAIL_SIZES } from './constants.ts';
import ProjectCard from './ProjectCard.tsx';
import { ANIMATION_LOAD_DELAY_MS } from './ProjectAnimation/constants.ts';

/** Renders a card in a list, as the projects section does. */
const renderCard = props =>
  render(
    <List>
      <ProjectCard {...props} />
    </List>,
  );

const CHESS = {
  name: 'Jeu d’échecs',
  type: 'Jeu',
  description: 'Jeu d’échecs à deux dans le navigateur.',
  thumbnails: [
    { url: '/chess-480.webp', width: 480, height: 300 },
    { url: '/chess-960.webp', width: 960, height: 600 },
  ],
  url: 'https://chess.issoufi.fr/',
  githubUrl: 'https://github.com/AIssoufi/chess',
  technologies: ['JavaScript', 'Gulp'],
};

/** A featured project with every address: its site, its code, its design system and its API. */
const FANAL = {
  ...CHESS,
  name: 'Fanal',
  type: 'SaaS',
  featured: true,
  url: 'https://fanal.issoufi.fr/',
  githubUrl: 'https://github.com/AIssoufi/fanal',
  designSystemUrl: 'https://storybook.issoufi.fr/',
  apiUrl: 'https://api.fanal.issoufi.fr/docs',
};

/** Files of a looping animation, as `.data/projects.json` gives them. */
const ANIMATIONS = [
  { url: '/fanal-1440.avif', media: '(min-width: 520px)' },
  { url: '/fanal-960.avif' },
];

/** The card, the item of the list that holds the heading of the project. */
const getCard = () => screen.getByRole('heading', { level: 3 }).closest('li');

describe('ProjectCard', () => {
  it('renders an empty item without any props', () => {
    const { container } = renderCard();

    expect(screen.getByRole('heading', { level: 3 })).toHaveTextContent('');
    expect(screen.queryByRole('link')).not.toBeInTheDocument();
    expect(container.querySelector('img')).not.toBeInTheDocument();
  });

  it('renders the name, the type, the description and the technologies of a project', () => {
    renderCard(CHESS);

    expect(screen.getByRole('heading', { level: 3, name: 'Jeu d’échecs' })).toBeInTheDocument();
    expect(screen.getByText('Jeu')).toBeInTheDocument();
    expect(screen.getByText(CHESS.description).tagName).toBe('P');
    expect(screen.getByRole('list', { name: 'Technologies' }).querySelectorAll('li')).toHaveLength(
      2,
    );
  });

  it('writes the type right after the name, past a middle dot that screen readers skip', () => {
    renderCard(CHESS);

    const heading = screen.getByRole('heading', { level: 3 });
    const typeGroup = heading.nextElementSibling;
    const separator = typeGroup?.firstElementChild;
    const type = separator?.nextElementSibling;
    expect(separator).toHaveTextContent('·');
    expect(separator).toHaveAttribute('aria-hidden', 'true');
    expect(type).toHaveTextContent('Jeu');
    expect(declaredStyle({ element: type, property: 'text-transform' })).toBe('uppercase');
    expect(declaredStyle({ element: type, property: 'font-family' })).toBe(
      serializeCssValue({ property: 'font-family', value: theme.fonts.mono }),
    );
    expect(declaredStyle({ element: type, property: 'font-size' })).toBe(theme.fontSizes[12]);
    expect(declaredStyle({ element: heading.parentElement, property: 'flex-wrap' })).toBe('wrap');
  });

  it('keeps the middle dot with the type, so that it never ends a line alone', () => {
    renderCard(CHESS);

    const typeGroup = screen.getByText('·').parentElement;
    expect(typeGroup).toContainElement(screen.getByText('Jeu'));
    expect(declaredStyle({ element: typeGroup, property: 'display' })).toBe('inline-flex');
  });

  it.each([
    ['blank', ' '],
    ['missing', undefined],
  ])('writes the type without a middle dot before it when the name is %s', (_, value) => {
    renderCard({ ...CHESS, name: value });

    expect(screen.getByText('Jeu')).toBeInTheDocument();
    expect(screen.queryByText('·')).not.toBeInTheDocument();
  });

  it.each([
    ['blank', ' '],
    ['missing', undefined],
  ])('leaves out the middle dot and the description when they are %s', (_, value) => {
    renderCard({ ...CHESS, type: value, description: value });

    expect(screen.queryByText('·')).not.toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 3 }).nextElementSibling).toBeNull();
    expect(getCard().querySelector('p')).not.toBeInTheDocument();
  });

  it('writes its description in 15 px, in the secondary gray', () => {
    renderCard(CHESS);

    const description = screen.getByText(CHESS.description);
    expect(declaredStyle({ element: description, property: 'font-size' })).toBe(
      theme.fontSizes[15],
    );
    expect(declaredStyle({ element: description, property: 'color' })).toBe(
      serializeCssValue({ property: 'color', value: theme.colors['foreground-secondary'] }),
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
      serializeCssValue({ property: 'border-radius', value: `${innerRadius} ${innerRadius} 0 0` }),
    );
  });

  it('opens the project and its code in a new tab, buttons named after the project', () => {
    renderCard(CHESS);

    // Like Chromium and Safari, jsdom puts a space before a text hidden out of the flow, such as
    // the name of the project after the label of the button (ISF-590-E1)
    expect(
      screen.getByRole('link', { name: 'Essayer , Jeu d’échecs (nouvel onglet)' }),
    ).toHaveAttribute('href', CHESS.url);
    expect(
      screen.getByRole('link', { name: 'GitHub , Jeu d’échecs (nouvel onglet)' }),
    ).toHaveAttribute('href', CHESS.githubUrl);
    expect(screen.getAllByRole('link')).toHaveLength(2);
  });

  it('opens its design system and its API too, after the site and the code', () => {
    renderCard(FANAL);

    const links = screen.getAllByRole('link');
    expect(links.map(link => link.getAttribute('href'))).toEqual([
      FANAL.url,
      FANAL.githubUrl,
      FANAL.designSystemUrl,
      FANAL.apiUrl,
    ]);
    expect(links[2]).toHaveAccessibleName('Design system , Fanal (nouvel onglet)');
    expect(links[3]).toHaveAccessibleName('API , Fanal (nouvel onglet)');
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
    ['a site', { url: '' }, /^Essayer/],
    ['a code', { githubUrl: ' ' }, /^GitHub/],
    ['a design system', { designSystemUrl: undefined }, /^Design system/],
    ['an API', { apiUrl: '' }, /^API/],
  ])('leaves out the button of %s without its address', (_, override, name) => {
    renderCard({ ...FANAL, ...override });

    expect(screen.queryByRole('link', { name })).not.toBeInTheDocument();
    expect(screen.getAllByRole('link')).toHaveLength(3);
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

  describe('with an animation', () => {
    beforeEach(() => {
      vi.useFakeTimers();
    });

    afterEach(() => {
      vi.useRealTimers();
      vi.restoreAllMocks();
      vi.unstubAllGlobals();
    });

    it('shows its animation over its screenshot, which stays under it, once on the screen', () => {
      const { setOnScreen } = stubIntersectionObserver();
      const { container } = renderCard({ ...FANAL, animations: ANIMATIONS });
      const thumbnailBox = container.querySelector('img').parentElement;
      const frame = thumbnailBox.lastElementChild;

      setOnScreen({ element: frame, isOnScreen: true });
      act(() => {
        vi.advanceTimersByTime(ANIMATION_LOAD_DELAY_MS);
      });

      expect(thumbnailBox.firstElementChild.tagName).toBe('IMG');
      expect(frame.querySelector('picture > img')).toHaveAttribute('src', '/fanal-960.avif');
      expect(declaredStyle({ element: thumbnailBox, property: 'position' })).toBe('relative');
    });

    it('keeps its screenshot alone without an animation', () => {
      stubIntersectionObserver();
      const { container } = renderCard(FANAL);

      const thumbnailBox = container.querySelector('img').parentElement;
      expect(thumbnailBox.children).toHaveLength(1);
      expect(container.querySelector('picture')).not.toBeInTheDocument();
    });

    it('draws no animation without a screenshot, which would show nothing while it loads', () => {
      stubIntersectionObserver();
      const { container } = renderCard({ ...FANAL, thumbnails: [], animations: ANIMATIONS });

      expect(container.querySelector('[aria-hidden="true"]:empty')).not.toBeInTheDocument();
      expect(container.querySelector('img')).not.toBeInTheDocument();
    });
  });

  it('names the buttons by their text alone without a project name', () => {
    renderCard({ ...CHESS, name: '' });

    expect(screen.getByRole('link', { name: 'Essayer (nouvel onglet)' })).toBeInTheDocument();
  });

  it('shows its whole screenshot in a 16:10 box, rather than a box of fixed height', () => {
    const { container } = renderCard(CHESS);

    const thumbnailBox = container.querySelector('img').parentElement;
    expect(declaredStyle({ element: thumbnailBox, property: 'aspect-ratio' })).toBe(
      serializeCssValue({ property: 'aspect-ratio', value: THUMBNAIL_ASPECT_RATIO }),
    );
    expect(declaredStyle({ element: thumbnailBox, property: 'height' })).toBe('');
    // The ratio sizes the box inside its bottom border, which would otherwise crop the screenshot
    expect(declaredStyle({ element: thumbnailBox, property: 'box-sizing' })).toBe('content-box');
  });

  it('spans the whole grid when featured, with a larger name and more room around its text', () => {
    const { container } = renderCard(FANAL);

    const heading = screen.getByRole('heading', { level: 3 });
    expect(declaredStyle({ element: getCard(), property: 'grid-column' })).toBe(
      serializeCssValue({ property: 'grid-column', value: '1 / -1' }),
    );
    expect(declaredStyle({ element: heading, property: 'font-size' })).toBe(theme.fontSizes[20]);
    expect(
      declaredStyle({ element: heading.parentElement.parentElement, property: 'padding' }),
    ).toBe(theme.space[24]);
    expect(container.querySelector('img')).toHaveAttribute('sizes', FEATURED_THUMBNAIL_SIZES);
  });

  it.each([
    ['without the flag', undefined],
    ['with a flag that is no boolean', 'true'],
  ])('takes one column %s, with a 17 px name', (_, featured) => {
    const { container } = renderCard({ ...FANAL, featured });

    const heading = screen.getByRole('heading', { level: 3 });
    expect(declaredStyle({ element: getCard(), property: 'grid-column' })).toBe('');
    expect(declaredStyle({ element: heading, property: 'font-size' })).toBe(theme.fontSizes[17]);
    expect(
      declaredStyle({ element: heading.parentElement.parentElement, property: 'padding' }),
    ).toBe(theme.space[20]);
    expect(container.querySelector('img')).toHaveAttribute('sizes', THUMBNAIL_SIZES);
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

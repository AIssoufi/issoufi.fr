import { act, fireEvent, render, screen, within } from '@testing-library/react';
import { statSync } from 'node:fs';
import { join } from 'node:path';

import i18n from '../../../i18n/index.ts';
import {
  isPublicFile,
  readPublicAvifSequenceSeconds,
  readPublicAvifSequenceSize,
  readPublicWebpSize,
} from '../../../publicFileTestUtils.ts';
import { declaredStyle } from '../../../styleTestUtils.js';
import projectsData from './.data/projects.json';
import { PROJECT_LIST_ID } from './constants.ts';
import { getAnimationSources } from './ProjectCard/ProjectAnimation/utils.ts';
import Projects from './Projects.tsx';

/**
 * Most bytes of a file of a project animation (`docs/assets.md`): the `LARGE_FILE_BYTES` above
 * which `pnpm size` warns (`scripts/ci/constants/bundle.mjs`). The heaviest, the 1440 px animation
 * of Fanal, weighs 272 kB.
 */
const PROJECT_ANIMATION_MAX_BYTES = 500_000;

/** Shortest loop of a project animation, in seconds (`docs/assets.md`). */
const PROJECT_ANIMATION_MIN_SECONDS = 6;

/** Longest loop of a project animation, in seconds (`docs/assets.md`). */
const PROJECT_ANIMATION_MAX_SECONDS = 15;

/** Ratio of the width to the height of a project animation, the 16:10 of the screenshots. */
const ANIMATION_RATIO = 16 / 10;

/** URLs of the files of the animation of a project, those that its card keeps, in their order. */
const getAnimationUrls = animations => {
  const files = getAnimationSources(animations);
  return files ? [...files.sources.map(({ url }) => url), files.src] : [];
};

/** Names of the projects, in the order of their cards. */
const getProjectNames = () =>
  screen.getAllByRole('heading', { level: 3 }).map(heading => heading.textContent);

/**
 * The filter button whose name starts with a label, such as `API`. Like Chromium and Safari, jsdom
 * puts a space before the count, a text hidden out of the flow (ISF-590-E1): `API , 2 projets`.
 */
const getFilter = label => screen.getByRole('button', { name: new RegExp(`^${label} , \\d`) });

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

  it('serves each screenshot from public/ as a WebP image of the size that the data gives it', () => {
    const thumbnails = projectsData.projects.flatMap(({ thumbnails = [] }) => thumbnails);

    expect(thumbnails.length).toBeGreaterThan(0);
    thumbnails.forEach(({ url, width, height }) => {
      expect(readPublicWebpSize(url), url).toEqual({ width, height });
    });
  });

  it('gives an animation to each project, from files of public/', () => {
    const animationUrls = projectsData.projects.map(({ animations }) =>
      getAnimationUrls(animations),
    );

    // The Fanal card gives a sharper animation to the screens of 520 px and wider
    expect(animationUrls).toEqual([
      ['/fanal-1440.avif', '/fanal-960.avif'],
      ['/chess.avif'],
      ['/connect-four.avif'],
      ['/pedalboards.avif'],
      ['/calculator.avif'],
    ]);
    animationUrls.flat().forEach(url => {
      expect(isPublicFile(url), url).toBe(true);
    });
    // Every file of the data is a valid one, which the card keeps
    projectsData.projects.forEach(({ animations = [] }) => {
      expect(getAnimationUrls(animations)).toHaveLength(animations.length);
    });
  });

  it('gives every screen the file without a media query, after those for some screens', () => {
    projectsData.projects
      .map(({ animations = [] }) => animations)
      .filter(animations => animations.length > 0)
      .forEach(animations => {
        const forSomeScreens = animations.slice(0, -1);

        expect(forSomeScreens.every(({ media }) => typeof media === 'string')).toBe(true);
        expect(animations.at(-1).media).toBeUndefined();
      });
  });

  it('makes each animation an animated AVIF image of the 16:10 ratio of the screenshots', () => {
    const animationUrls = projectsData.projects.flatMap(({ animations }) =>
      getAnimationUrls(animations),
    );

    expect(animationUrls.length).toBeGreaterThan(0);
    animationUrls.forEach(url => {
      const size = readPublicAvifSequenceSize(url);

      expect(size, url).not.toBeNull();
      expect(size.width / size.height, url).toBe(ANIMATION_RATIO);
    });
    // The Fanal card keeps the 1440 px of its recording from 520 px wide
    expect(readPublicAvifSequenceSize('/fanal-1440.avif')?.width).toBe(1440);
    expect(readPublicAvifSequenceSize('/fanal-960.avif')?.width).toBe(960);
  });

  it('keeps each animation file light', () => {
    const animationUrls = projectsData.projects.flatMap(({ animations }) =>
      getAnimationUrls(animations),
    );

    expect(animationUrls.length).toBeGreaterThan(0);
    animationUrls.forEach(url => {
      expect(statSync(join('public', url)).size, url).toBeLessThanOrEqual(
        PROJECT_ANIMATION_MAX_BYTES,
      );
    });
  });

  it('makes each animation loop over 6 to 15 seconds', () => {
    const animationUrls = projectsData.projects.flatMap(({ animations }) =>
      getAnimationUrls(animations),
    );

    expect(animationUrls.length).toBeGreaterThan(0);
    animationUrls.forEach(url => {
      const seconds = readPublicAvifSequenceSeconds(url);

      expect(seconds, url).toBeGreaterThanOrEqual(PROJECT_ANIMATION_MIN_SECONDS);
      expect(seconds, url).toBeLessThanOrEqual(PROJECT_ANIMATION_MAX_SECONDS);
    });
  });

  it('gives each project its type, its description and its technologies', () => {
    render(<Projects />);

    const chess = getCardOf('Jeu d’échecs');
    const chessData = projectsData.projects.find(({ nameKey }) => nameKey === 'chess');
    expect(within(chess).getByText('Jeu')).toBeInTheDocument();
    expect(
      within(chess).getByText(/contre l’ordinateur sur huit niveaux, ou à deux sur le même écran/),
    ).toBeInTheDocument();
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

  it('shows every project under the filters, the first one pressed, which control the list', () => {
    render(<Projects />);

    const group = screen.getByRole('group', { name: 'Filtrer les projets' });
    expect(
      within(group)
        .getAllByRole('button')
        .map(({ textContent }) => textContent),
    ).toEqual(['Tout, 5 projets5', 'Design system, 1 projet1', 'API, 2 projets2']);
    expect(getFilter('Tout')).toHaveAttribute('aria-pressed', 'true');
    expect(getFilter('API')).toHaveAttribute('aria-controls', PROJECT_LIST_ID);
    expect(document.getElementById(PROJECT_LIST_ID)).toContainElement(getCardOf('Fanal'));
    expect(group.compareDocumentPosition(getCardOf('Fanal'))).toBe(
      Node.DOCUMENT_POSITION_FOLLOWING,
    );
  });

  it('shows only the projects of the pressed filter, then all of them again', () => {
    render(<Projects />);

    fireEvent.click(getFilter('Design system'));

    expect(getProjectNames()).toEqual(['Fanal']);
    expect(getFilter('Design system')).toHaveAttribute('aria-pressed', 'true');
    expect(getFilter('Tout')).toHaveAttribute('aria-pressed', 'false');

    fireEvent.click(getFilter('API'));

    expect(getProjectNames()).toEqual(['Fanal', 'Puissance 4']);
    expect(getFilter('API')).toHaveAttribute('aria-pressed', 'true');
    expect(getFilter('Design system')).toHaveAttribute('aria-pressed', 'false');

    fireEvent.click(getFilter('Tout'));

    expect(getProjectNames()).toHaveLength(projectsData.projects.length);
    expect(getFilter('Tout')).toHaveAttribute('aria-pressed', 'true');
  });

  it('keeps the counts of the buttons while a filter hides cards', () => {
    render(<Projects />);

    fireEvent.click(getFilter('Design system'));

    expect(getFilter('Tout')).toHaveAccessibleName('Tout , 5 projets');
    expect(getFilter('API')).toHaveAccessibleName('API , 2 projets');
  });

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
    expect(
      within(getCardOf('Chess game')).getByText(
        /against the computer on eight levels, or two players on one screen/,
      ),
    ).toBeInTheDocument();
    expect(screen.getAllByRole('link', { name: /^Try it/ })).toHaveLength(5);
    expect(screen.getByRole('group', { name: 'Filter the projects' })).toBeInTheDocument();

    fireEvent.click(getFilter('API'));

    expect(getProjectNames()).toEqual(['Fanal', 'Connect Four']);
  });
});

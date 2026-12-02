import { act, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import i18n from '../../i18n/index.ts';
import { LANGUAGES } from '../../i18n/constants.ts';
import { en } from '../../i18n/en.ts';
import { fr } from '../../i18n/fr.ts';
import { theme } from '../../theme/index.ts';
import { declaredStyle, serializeCssValue } from '../../styleTestUtils.js';
import { getPage } from '../../utils/pages.ts';
import { readPublicWebpSize } from '../../publicFileTestUtils.ts';
import { INTERACTIVE_SELECTOR, readBackgroundImages } from '../testUtils.js';
import { MAX_THUMBNAIL_ASPECT_RATIO, THUMBNAIL_FILE_WIDTHS_PX } from './Project/constants.ts';
import { getThumbnailSources } from './Project/utils/thumbnails.ts';
import freelanceProjectsData from './.data/freelance-projects.json';
import personalProjectsData from './.data/personal-projects.json';
import { Projects } from './Projects.tsx';

/** Projects of the page, in its order: the freelance section, then the personal one. */
const allProjects = [...freelanceProjectsData.projects, ...personalProjectsData.projects];

/** Name and kind of each card of the page in French, in the order of the page. */
const FRENCH_CARDS = [
  ['Actu-Infos.fr', 'Site d’actualités'],
  ['Kane Riviera Transfert', 'Application web'],
  ['Cadeaux de naissance', 'Site vitrine'],
  ['Trouillet Décors', 'Site vitrine'],
  ['Y-YServicies', 'Site vitrine'],
  ['Study SARL', 'Site web'],
  ['Jeu d’échecs', 'Application web'],
  ['Calculatrice', 'Application web'],
  ['Magasin de plugins audio', 'Application web'],
  ['Puissance 4', 'Application web'],
];

/** Name and kind of each card of the page in English: translated, except the client names. */
const ENGLISH_CARDS = [
  ['Actu-Infos.fr', 'News website'],
  ['Kane Riviera Transfert', 'Web application'],
  ['Baby gifts', 'Brochure website'],
  ['Trouillet Décors', 'Brochure website'],
  ['Y-YServicies', 'Brochure website'],
  ['Study SARL', 'Website'],
  ['Chess game', 'Web application'],
  ['Calculator', 'Web application'],
  ['Audio plugin store', 'Web application'],
  ['Connect Four', 'Web application'],
];

/** Index in {@link FRENCH_CARDS} of the first card of the personal section. */
const FIRST_PERSONAL_CARD_INDEX = freelanceProjectsData.projects.length;

/** French name and address of each demo that a card links, in the order of the page. */
const DEMO_LINKS = [
  ['Actu-Infos.fr', 'https://actu-infos.fr/'],
  ['Jeu d’échecs', 'https://chess.issoufi.fr/'],
  ['Calculatrice', 'https://calculator.issoufi.fr/'],
  ['Magasin de plugins audio', 'https://pedalboards.issoufi.fr/'],
  ['Puissance 4', 'https://connect-four.issoufi.fr/'],
];

/** A text that holds more than whitespace. */
const FILLED_TEXT = /\S/;

const TABLET_MEDIA = `(min-width: ${theme.screens.tablet})`;

/** French name of the first freelance project, the first card of the page on every layout. */
const FIRST_PROJECT_NAME = fr.projects.names[freelanceProjectsData.projects[0].nameKey];

/** Thumbnail of the first freelance project, which the first section shows on every layout. */
const firstThumbnail = () =>
  screen.getByText(FIRST_PROJECT_NAME).closest('li').querySelector('img');

/** Cards that the page shows, in their order: the items that a level 3 heading names. */
const listCards = () =>
  screen.getAllByRole('heading', { level: 3 }).map(heading => heading.closest('li'));

/** Name that the heading of a card shows: its first text, before what only screen readers read. */
const cardNameOf = card => {
  const heading = card.querySelector('h3');
  return (heading.querySelector('a') ?? heading).firstChild.textContent;
};

/** French name of the button that folds an open section into its row. */
const SHOW_LESS_NAME = fr.projects.showLess;

/** French name of the button that shows every card of a folded section, with their count. */
const SHOW_ALL_NAME = /^Tout afficher/;

/** French or English accessible name of a like button, which starts with the action. */
const LIKE_BUTTON_NAME = /^(Aimer|Like) /;

/** Like buttons of every card that the page shows. */
const likeButtons = () => screen.getAllByRole('button', { name: LIKE_BUTTON_NAME });

describe('Projects', () => {
  afterEach(async () => {
    await act(() => i18n.changeLanguage('fr'));
    localStorage.clear();
  });

  it('renders the freelance and personal sections', () => {
    render(<Projects />);

    expect(screen.getByText('Projets freelance')).toBeInTheDocument();
    expect(screen.getByText('Projets personnels')).toBeInTheDocument();
  });

  it('has a single main landmark and a single level 1 heading', () => {
    render(<Projects />);

    expect(screen.getAllByRole('main')).toHaveLength(1);
    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1);
  });

  it('titles the page for screen readers, and each section with a level 2 heading', () => {
    render(<Projects />);
    const sectionTitles = screen.getAllByRole('heading', { level: 2 });

    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Projets');
    expect(sectionTitles.map(title => title.textContent)).toEqual([
      'Projets freelance',
      'Projets personnels',
    ]);
  });

  it('names the page in English once the language changes', async () => {
    render(<Projects />);

    await act(() => i18n.changeLanguage('en'));

    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Projects');
  });

  // The initial load leaves the texts of the page out: its chunk brings them, before it renders
  it('adds its texts to every language when its chunk loads', async () => {
    vi.resetModules();
    vi.doMock('./Projects.tsx', () => ({}));
    // Unmocks even when an expectation fails, for the next tests of the file
    try {
      const { default: pageI18n } = await import('../../i18n/index.ts');

      expect(pageI18n.getResource('fr', 'translation', 'projects')).toBeUndefined();
      await import('./index.ts');

      expect(pageI18n.getResource('fr', 'translation', 'projects')).toEqual(fr.projects);
      expect(pageI18n.getResource('en', 'translation', 'projects')).toEqual(en.projects);
    } finally {
      vi.doUnmock('./Projects.tsx');
    }
  });

  it('hides the page title from the screen, out of the flow of the sections', () => {
    render(<Projects />);
    const pageTitle = screen.getByRole('heading', { level: 1 });
    const style = property => declaredStyle({ element: pageTitle, property });

    expect(style('position')).toBe('absolute');
    expect(style('width')).toBe('1px');
    expect(style('height')).toBe('1px');
    expect(style('overflow')).toBe('hidden');
    expect(style('clip-path')).toBe('inset(50%)');
  });

  describe.each(allProjects.map(project => [project.nameKey, project]))(
    'screenshot of %s',
    (_nameKey, { thumbnails }) => {
      it('serves each file from public/ as a WebP image of the size that the data gives it', () => {
        expect(thumbnails.length).toBeGreaterThan(0);
        thumbnails.forEach(({ url, width, height }) => {
          expect(readPublicWebpSize(url), url).toEqual({ width, height });
        });
      });

      it('gives its files distinct widths, in the ratio of the widest one', () => {
        const widths = thumbnails.map(({ width }) => width);
        expect(new Set(widths).size).toBe(widths.length);
        const widest = thumbnails.reduce((wider, file) =>
          file.width > wider.width ? file : wider,
        );
        thumbnails.forEach(({ url, width, height }) => {
          // A resized file rounds its height to a whole pixel
          expect(Math.abs(height - (width * widest.height) / widest.width), url).toBeLessThan(1);
        });
      });

      it('has a file at each standard width below its widest, which its original may narrow', () => {
        const widths = thumbnails.map(({ width }) => width).sort((first, second) => first - second);
        const widest = widths[widths.length - 1];

        expect(widest).toBeLessThanOrEqual(Math.max(...THUMBNAIL_FILE_WIDTHS_PX));
        expect(widths.slice(0, -1)).toEqual(
          THUMBNAIL_FILE_WIDTHS_PX.filter(standardWidth => standardWidth < widest),
        );
      });

      it('is no wider than 16:10, so that its files serve a card of any width', () => {
        thumbnails.forEach(({ url, width, height }) => {
          expect(width / height, url).toBeLessThanOrEqual(MAX_THUMBNAIL_ASPECT_RATIO);
        });
      });

      it('gives every card the files of its screenshot, in its srcset', () => {
        expect(getThumbnailSources(thumbnails)?.srcSet.split(', ')).toHaveLength(thumbnails.length);
      });
    },
  );

  it('downloads the first thumbnail at once, before the others, which wait for the screen', () => {
    render(<Projects />);
    const [firstThumbnail, ...otherThumbnails] = document.querySelectorAll('img');

    expect(firstThumbnail.closest('li')).toHaveTextContent('Actu-Infos.fr');
    expect(firstThumbnail).toHaveAttribute('loading', 'eager');
    expect(firstThumbnail).toHaveAttribute('fetchpriority', 'high');
    // Every card of both sections, which both show at load
    expect(otherThumbnails).toHaveLength(allProjects.length - 1);
    otherThumbnails.forEach(thumbnail => {
      expect(thumbnail).toHaveAttribute('loading', 'lazy');
      expect(thumbnail).toHaveAttribute('fetchpriority', 'low');
    });
  });

  it('shows the background photo of its entry in PAGES, over its placeholder', () => {
    const { url, portraitUrl, placeholderUrl } = getPage('/projects').backgroundPhoto;
    render(<Projects />);

    expect(readBackgroundImages(screen.getByRole('main'))).toEqual({
      image: `url("${url}"), url("${placeholderUrl}")`,
      portraitImage: `url("${portraitUrl}"), url("${placeholderUrl}")`,
    });
  });

  it.each(
    LANGUAGES.flatMap(language =>
      allProjects.map(({ nameKey, typeKey }) => [language, nameKey, typeKey]),
    ),
  )(
    'translates into %s the name %s and the kind %s of the project',
    (language, nameKey, typeKey) => {
      for (const key of [`projects.names.${nameKey}`, `projects.types.${typeKey}`]) {
        // Read without the fallback to French, which would hide a missing text
        const text = i18n.getResource(language, 'translation', key);

        expect(text, `${key} in ${language}`).toMatch(FILLED_TEXT);
      }
    },
  );

  it.each([
    ['fr', FRENCH_CARDS],
    ['en', ENGLISH_CARDS],
  ])('shows the name and the kind of every card in %s', async (language, expectedCards) => {
    render(<Projects />);
    await act(() => i18n.changeLanguage(language));

    const cards = listCards();
    expect(cards).toHaveLength(expectedCards.length);
    expectedCards.forEach(([name, type], index) => {
      expect(cardNameOf(cards[index])).toBe(name);
      expect(within(cards[index]).getByText(type)).toBeInTheDocument();
    });
  });

  it.each(['Trouillet Décors', 'Y-YServicies'])(
    'shows the client %s with the spelling confirmed by the site owner',
    async name => {
      render(<Projects />);

      expect(screen.getByText(name).closest('h3')).toBeInTheDocument();
      expect(listCards().map(cardNameOf)).toContain(name);
    },
  );

  it('gives every project of the page its own integer id, which keys its like in the storage', () => {
    const ids = allProjects.map(({ id }) => id);

    for (const id of ids) expect(Number.isInteger(id), `id ${id}`).toBe(true);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it.each(LANGUAGES)(
    'likes no project and shows no count on a first visit, in %s',
    async language => {
      render(<Projects />);
      await act(() => i18n.changeLanguage(language));

      expect(likeButtons()).toHaveLength(allProjects.length);
      for (const likeButton of likeButtons()) {
        expect(likeButton).toHaveAttribute('aria-pressed', 'false');
        expect(likeButton).toHaveTextContent(/^$/);
      }
    },
  );

  it('likes a personal project without liking the freelance project in the same place, after a reload', async () => {
    /** First like button of each section, the freelance one then the personal one. */
    const firstLikeOfEachSection = () =>
      screen
        .getAllByRole('heading', { level: 2 })
        .map(title => title.closest('section'))
        .map(section => within(section).getAllByRole('button', { name: LIKE_BUTTON_NAME })[0]);
    const { unmount } = render(<Projects />);
    await userEvent.click(firstLikeOfEachSection()[1]);
    unmount();

    render(<Projects />);
    const [firstFreelanceLike, firstPersonalLike] = firstLikeOfEachSection();

    expect(firstPersonalLike).toHaveAccessibleName(
      `Aimer ${FRENCH_CARDS[FIRST_PERSONAL_CARD_INDEX][0]}`,
    );
    expect(firstPersonalLike).toHaveAttribute('aria-pressed', 'true');
    expect(firstFreelanceLike).toHaveAccessibleName(`Aimer ${FRENCH_CARDS[0][0]}`);
    expect(firstFreelanceLike).toHaveAttribute('aria-pressed', 'false');
  });

  it('opens both sections with every card shown, each folding into its row on "Show less"', async () => {
    render(<Projects />);

    expect(listCards()).toHaveLength(allProjects.length);
    const showLessButtons = screen.getAllByRole('button', { name: SHOW_LESS_NAME });
    expect(showLessButtons).toHaveLength(2);
    for (const button of showLessButtons) expect(button).toHaveAttribute('aria-expanded', 'true');
    expect(screen.queryByRole('button', { name: SHOW_ALL_NAME })).toBeNull();
    expect(screen.queryByRole('button', { name: fr.projects.previousPage })).toBeNull();
    expect(screen.queryByRole('button', { name: fr.projects.nextPage })).toBeNull();

    await userEvent.click(showLessButtons[0]);

    const freelanceSection = screen
      .getByRole('heading', { name: 'Projets freelance' })
      .closest('section');
    const showAllButton = within(freelanceSection).getByRole('button', { name: SHOW_ALL_NAME });
    expect(showAllButton).toHaveTextContent(`(${freelanceProjectsData.projects.length})`);
    expect(showAllButton).toHaveAttribute('aria-expanded', 'false');
    expect(
      within(freelanceSection).getByRole('button', { name: fr.projects.nextPage }),
    ).toBeInTheDocument();
    expect(listCards().length).toBeLessThan(allProjects.length);
    expect(screen.getAllByRole('button', { name: SHOW_LESS_NAME })).toHaveLength(1);
  });

  it.each([
    ['fr', fr],
    ['en', en],
  ])(
    'links every project that has a url, telling that it opens a new tab, in %s',
    async (language, translations) => {
      render(<Projects />);
      await act(() => i18n.changeLanguage(language));

      const links = screen.getAllByRole('link');
      const linkNames = allProjects
        .filter(({ url }) => url)
        .map(
          ({ nameKey }) =>
            `${translations.projects.names[nameKey]} ${translations.newTabLink.notice}`,
        );
      expect(links.map(link => link.textContent)).toEqual(linkNames);
      links.forEach((link, index) => expect(link).toHaveAccessibleName(linkNames[index]));
      for (const link of links) expect(link.querySelector(INTERACTIVE_SELECTOR)).toBeNull();
    },
  );

  it('links each demo to its address on issoufi.fr, in a new tab', async () => {
    render(<Projects />);

    const links = screen.getAllByRole('link');
    expect(links.map(link => [link.textContent, link.getAttribute('href')])).toEqual(
      DEMO_LINKS.map(([name, url]) => [`${name} ${fr.newTabLink.notice}`, url]),
    );
    for (const link of links) {
      expect(link).toHaveAttribute('target', '_blank');
      expect(link).toHaveAttribute('rel', 'noopener noreferrer');
    }
  });
});

/** Layouts of the cards of a section: the row after "Show less", then every card, as at load. */
const CARD_LAYOUTS = [
  ['the row', { isShowingAll: false }],
  ['the "Show all" rows', { isShowingAll: true }],
];

/** Folds the first section into its row when `isShowingAll` is false, which every card shows. */
const showCardLayout = async ({ isShowingAll }) => {
  if (isShowingAll) return;

  const [showLessButton] = screen.getAllByRole('button', { name: SHOW_LESS_NAME });
  await userEvent.click(showLessButton);
};

describe('Projects layout on mobile', () => {
  it.each(CARD_LAYOUTS)(
    'lines the cards of %s up with the section title below the tablet width',
    async (_layout, layout) => {
      render(<Projects />);
      await showCardLayout(layout);

      const grid = firstThumbnail().closest('ul');
      const card = firstThumbnail().closest('li');
      const header = screen.getByText('Projets freelance').closest('header');
      const cardMargin = declaredStyle({ element: card, property: 'margin' });
      const gridPadding = serializeCssValue({
        property: 'padding-left',
        value: `calc(${theme.space.page} - ${cardMargin})`,
      });

      expect(cardMargin).toBe(theme.space['project-card-margin']);
      expect(declaredStyle({ element: header, property: 'padding-left' })).toBe(theme.space.page);
      expect(declaredStyle({ element: grid, property: 'padding-left' })).toBe(gridPadding);
      expect(declaredStyle({ element: grid, property: 'padding-right' })).toBe(gridPadding);
      // Padded by the list, not by its first and last cards, which would be wider than the others
      for (const property of ['padding-left', 'padding-right']) {
        expect(declaredStyle({ element: card, property, pseudo: ':first-child' })).toBe('');
        expect(declaredStyle({ element: card, property, pseudo: ':last-child' })).toBe('');
      }
    },
  );

  it.each(CARD_LAYOUTS)(
    'removes the padding of %s from the tablet width',
    async (_layout, layout) => {
      render(<Projects />);
      await showCardLayout(layout);

      const grid = firstThumbnail().closest('ul');
      expect(declaredStyle({ element: grid, property: 'padding-left', media: TABLET_MEDIA })).toBe(
        '0px',
      );
      expect(declaredStyle({ element: grid, property: 'padding-right', media: TABLET_MEDIA })).toBe(
        '0px',
      );
    },
  );

  it('gives the page the gutters of the other pages from the tablet width', () => {
    render(<Projects />);

    const page = screen.getByRole('main');
    expect(declaredStyle({ element: page, property: 'padding-left', media: TABLET_MEDIA })).toBe(
      theme.space.page,
    );
    expect(declaredStyle({ element: page, property: 'padding-right', media: TABLET_MEDIA })).toBe(
      theme.space.page,
    );
  });

  it('lets the row of cards span the screen, so that it scrolls to the screen edges', async () => {
    render(<Projects />);
    await showCardLayout({ isShowingAll: false });

    // The padding of the list is inside the box it scrolls, unlike a padding of the page
    const page = screen.getByRole('main');
    const grid = firstThumbnail().closest('ul');
    expect(declaredStyle({ element: page, property: 'padding-left' })).toBe('0px');
    expect(declaredStyle({ element: page, property: 'padding-right' })).toBe('0px');
    expect(declaredStyle({ element: grid, property: 'display' })).toBe('flex');
    expect(declaredStyle({ element: grid, property: 'overflow-x' })).toBe('auto');
  });
});

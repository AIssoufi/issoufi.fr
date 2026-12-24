import { act, cleanup, configure, getConfig, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { LANGUAGE_STORAGE_KEY } from '../i18n/constants.ts';
import { en } from '../i18n/en.ts';
import { fr } from '../i18n/fr.ts';
import { declaredStyle, serializeCssValue } from '../styleTestUtils.js';
import { theme } from '../theme/index.ts';
import App from './App.tsx';

/** Media query of the desktop layout, where the header becomes a column beside the sections. */
const DESKTOP_MEDIA = `(min-width: ${theme.screens.desktop})`;

/** Runs the i18n setup again, as on a new page load, then adds the texts of the CV as well. */
const reloadI18n = async () => {
  vi.resetModules();
  const { addTranslations } = await import('../i18n/index.ts');
  addTranslations({ fr, en });
};

const description = () =>
  document.querySelector('meta[name="description"]').getAttribute('content');

/** Query of the French title of the home page, which only screen readers announce. */
const HOME_TITLE = { level: 1, name: fr.home.heading };

/** Query of the English title of the home page. */
const ENGLISH_HOME_TITLE = { level: 1, name: en.home.heading };

/**
 * Timeout of the `findBy` queries, in milliseconds: the app loads its not found page lazily, and
 * evaluates it again after `vi.resetModules`, which can outlast the default of 1 s while the whole
 * suite runs with coverage. It waits up to 8 s, under the 10 s that a test may last
 * (`TEST_TIMEOUT_MS`, `vite.config.ts`).
 */
const PAGE_LOAD_TIMEOUT_MS = 8000;

/** Opens the menu of the narrow screens, which jsdom shows, since it ignores media queries. */
const openMenu = ({ user, name = 'Ouvrir le menu' }) =>
  user.click(screen.getByRole('button', { name }));

describe('App', () => {
  const { asyncUtilTimeout } = getConfig();

  beforeAll(() => {
    configure({ asyncUtilTimeout: PAGE_LOAD_TIMEOUT_MS });
    // Vite transforms a lazily loaded page on its first import: import each once before the tests,
    // which still load them through React.lazy
    return Promise.all([import('../pages/NotFound/index.ts'), import('../pages/Legal/index.ts')]);
  });

  afterAll(() => {
    configure({ asyncUtilTimeout });
  });

  afterEach(() => {
    vi.restoreAllMocks();
    window.history.pushState({}, '', '/');
  });

  // The server sends the former pages, /projects and /experiences, to their section of the home
  // page (public/_redirects): the app never sees them, and would answer them as any unknown path
  it.each(['/page-inconnue', '/skills', '/projects', '/experiences/inconnu/2'])(
    'shows the not found page at %s without redirecting',
    async path => {
      window.history.pushState({}, '', path);
      render(<App />);

      expect(await screen.findByText('404')).toBeInTheDocument();
      expect(screen.getByText(`La page ${path} n’existe pas.`)).toBeInTheDocument();
      expect(window.location.pathname).toBe(path);
    },
  );

  it('shows the home page at the URL of one of its sections, not the not found page', async () => {
    window.history.pushState({}, '', '/#experiences');
    render(<App />);

    expect(await screen.findByRole('region', { name: 'Expériences' })).toBeInTheDocument();
    expect(screen.queryByText('404')).not.toBeInTheDocument();
  });

  it.each([
    ['/mentions-legales', fr],
    ['/en/mentions-legales', en],
  ])('shows the legal page at %s, with its own title', async (path, translations) => {
    // Added to the head, not in place of its content, which holds the styles that later tests read
    const meta = document.createElement('meta');
    meta.name = 'description';
    document.head.append(meta);
    onTestFinished(() => meta.remove());
    window.history.pushState({}, '', path);
    render(<App />);

    const title = { level: 1, name: translations.legal.title };
    expect(await screen.findByRole('heading', title)).toBeInTheDocument();
    expect(document.title).toBe(translations.meta.legal.title);
    expect(description()).toBe(translations.meta.legal.description);
  });

  it('goes to the legal page from the footer, then back to the home page from the logo', async () => {
    const user = userEvent.setup();
    render(<App />);
    expect(screen.queryByRole('link', { name: 'Accueil' })).not.toBeInTheDocument();

    await user.click(screen.getByRole('link', { name: 'Mentions légales' }));
    expect(
      await screen.findByRole('heading', { level: 1, name: 'Mentions légales' }),
    ).toHaveFocus();
    expect(window.location.pathname).toBe('/mentions-legales');

    await user.click(screen.getByRole('link', { name: 'Accueil' }));
    expect(screen.getByRole('heading', HOME_TITLE)).toHaveFocus();
    expect(window.location.pathname).toBe('/');
  });

  it.each(['/', '/#projects', '/mentions-legales', '/page-inconnue', '/en/', '/en/page-inconnue'])(
    'gives the page at %s a single main landmark and a single level 1 heading, with the header',
    async path => {
      window.history.pushState({}, '', path);
      render(<App />);

      expect(await screen.findAllByRole('main')).toHaveLength(1);
      expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1);
      expect(screen.getByRole('banner')).toBeInTheDocument();
      expect(screen.getByRole('contentinfo')).toBeInTheDocument();
    },
  );

  it('renders the home page and its four sections at once, without waiting for a chunk', () => {
    render(<App />);

    expect(screen.getByRole('heading', HOME_TITLE)).toBeInTheDocument();
    expect(screen.getAllByRole('region').map(region => region.id)).toEqual([
      'about',
      'projects',
      'experiences',
      'contact',
    ]);
  });

  it.each(['/en/', '/en', '/en/#contact'])(
    'shows the English home page at %s on a direct visit',
    path => {
      window.history.pushState({}, '', path);
      render(<App />);

      expect(screen.getByRole('heading', ENGLISH_HOME_TITLE)).toBeInTheDocument();
      expect(screen.getByRole('region', { name: 'Experience' })).toBeInTheDocument();
      expect(document.documentElement.lang).toBe('en');
    },
  );

  it.each(['/en/page-inconnue', '/en/projects/inconnu'])(
    'shows the not found page in English at %s',
    async path => {
      window.history.pushState({}, '', path);
      render(<App />);

      expect(await screen.findByText(`The page ${path} does not exist.`)).toBeInTheDocument();
      expect(screen.getByRole('link', { name: 'Back to home' })).toHaveAttribute('href', '/en/');
    },
  );

  it.each([
    ['/Projects', fr, 'fr'],
    ['/Mentions-legales', fr, 'fr'],
    ['/EXPERIENCES', fr, 'fr'],
    ['/en/Projects', en, 'en'],
    ['/EN/', fr, 'fr'],
    ['/En/experiences', fr, 'fr'],
  ])(
    'shows the not found page at %s, whose capitals the server does not serve either',
    async (path, translations, language) => {
      window.history.pushState({}, '', path);
      render(<App />);

      const title = translations.errors.notFound.title;
      expect(await screen.findByRole('heading', { level: 1, name: title })).toBeInTheDocument();
      expect(document.title).toBe(translations.meta.notFound.title);
      expect(document.documentElement.lang).toBe(language);
    },
  );

  it('goes to a section from the menu, on the same page, and closes the menu', async () => {
    const user = userEvent.setup();
    render(<App />);
    const page = screen.getByRole('main');

    await openMenu({ user });
    await user.click(screen.getByRole('link', { name: 'Projets' }));

    expect(window.location.pathname + window.location.hash).toBe('/#projects');
    expect(screen.getByRole('main')).toBe(page);
    expect(screen.getByRole('button', { name: 'Ouvrir le menu' })).toHaveAttribute(
      'aria-expanded',
      'false',
    );
  });

  it('lets the page column shrink to the screen width', () => {
    // A plain 1fr column grows to its widest content and makes narrow screens scroll sideways
    render(<App />);

    expect(getComputedStyle(screen.getByTestId('app')).gridTemplateColumns).toBe(
      serializeCssValue({ property: 'grid-template-columns', value: 'minmax(0, 1fr)' }),
    );
  });

  it('puts the header in a column beside the sections on desktop, which shrink to the rest', () => {
    render(<App />);

    expect(
      declaredStyle({
        element: screen.getByTestId('app'),
        property: 'grid-template-columns',
        media: DESKTOP_MEDIA,
      }),
    ).toBe(
      serializeCssValue({
        property: 'grid-template-columns',
        value: `${theme.sizes.sidebar} minmax(0, 1fr)`,
      }),
    );
  });

  it('grows with the page, so the column of the header stays on screen down to its end', () => {
    // The column sticks within the grid: a grid one screen high would let it leave the screen
    render(<App />);
    const app = screen.getByTestId('app');

    expect(declaredStyle({ element: app, property: 'min-height' })).toBe('100vh');
    expect(declaredStyle({ element: app, property: 'height' })).toBe('');
  });

  it('keeps the page within the width of its container, centered on wider screens', () => {
    render(<App />);
    const app = screen.getByTestId('app');

    expect(declaredStyle({ element: app, property: 'max-width' })).toBe(theme.sizes.container);
    expect(declaredStyle({ element: app, property: 'margin' })).toBe('0px auto');
  });

  describe('skip link', () => {
    it('is the first element that Tab reaches, before the language toggle of the header', async () => {
      const user = userEvent.setup();
      render(<App />);

      await user.tab();
      expect(screen.getByRole('link', { name: 'Aller au contenu' })).toHaveFocus();

      await user.tab();
      expect(screen.getByRole('link', { name: 'FR – Français' })).toHaveFocus();
    });

    it('moves the focus to the heading of the page with Enter', async () => {
      const user = userEvent.setup();
      render(<App />);
      const heading = screen.getByRole('heading', HOME_TITLE);

      await user.tab();
      await user.keyboard('{Enter}');

      expect(heading).toHaveFocus();
      expect(window.location.pathname + window.location.hash).toBe('/');
    });
  });

  describe('focus after a navigation', () => {
    it('leaves the focus alone on the first load, even at the URL of a section', () => {
      window.history.pushState({}, '', '/#projects');
      render(<App />);

      expect(screen.getByRole('region', { name: 'Projets' })).not.toHaveFocus();
      expect(document.body).toHaveFocus();
    });

    it('moves the focus to the section of a link of the menu chosen with the keyboard', async () => {
      const user = userEvent.setup();
      render(<App />);
      await openMenu({ user });
      screen.getByRole('link', { name: 'Contact' }).focus();

      await user.keyboard('{Enter}');

      expect(screen.getByRole('region', { name: 'Contact' })).toHaveFocus();
      expect(screen.getByRole('button', { name: 'Ouvrir le menu' })).toHaveAttribute(
        'aria-expanded',
        'false',
      );
    });

    it('draws no focus ring around the section, which is not a control', async () => {
      const user = userEvent.setup();
      render(<App />);
      await openMenu({ user });
      screen.getByRole('link', { name: 'Expériences' }).focus();

      await user.keyboard('{Enter}');

      const section = screen.getByRole('region', { name: 'Expériences' });
      expect(section).toHaveFocus();
      expect(getComputedStyle(section).outlineStyle).toBe('none');
    });
  });

  describe('when a page fails', () => {
    /** Error of a chunk that cannot be fetched, as the browser reports it. */
    const CHUNK_ERROR = new TypeError(
      'Failed to fetch dynamically imported module: https://issoufi.fr/assets/NotFound-abc123.js',
    );

    /**
     * Imports the app again with one of its pages replaced, so that its lazy page loads anew.
     * `page` is the path of the page module, as `App` imports it.
     */
    const importAppWith = async ({ page, factory }) => {
      vi.resetModules();
      vi.doMock(page, factory);
      const { default: AppWithFailingPage } = await import('./App.tsx');
      return AppWithFailingPage;
    };

    beforeEach(() => {
      // React logs every caught error
      vi.spyOn(console, 'error').mockImplementation(() => {});
    });

    afterEach(async () => {
      // Unmounts first, so that the language reset below updates no mounted page
      cleanup();
      vi.doUnmock('../pages/Home/index.ts');
      vi.doUnmock('../pages/NotFound/index.ts');
      vi.restoreAllMocks();
      localStorage.clear();
      await reloadI18n();
    });

    it('shows the error beside a header that still works when the home page throws', async () => {
      const user = userEvent.setup();
      const AppWithFailingPage = await importAppWith({
        page: '../pages/Home/index.ts',
        factory: () => ({
          Home: () => {
            throw new Error('Broken page');
          },
        }),
      });
      render(<AppWithFailingPage />);

      expect(
        await screen.findByRole('heading', { name: 'Une erreur est survenue' }),
      ).toBeInTheDocument();
      expect(screen.getByRole('button', { name: 'Recharger la page' })).toBeInTheDocument();

      await openMenu({ user });

      expect(screen.getByRole('button', { name: 'Fermer le menu' })).toHaveAttribute(
        'aria-expanded',
        'true',
      );
      expect(screen.getByRole('link', { name: 'Télécharger le CV' })).toBeInTheDocument();
    });

    it('shows the error when a page fails to load, in English after the toggle', async () => {
      const user = userEvent.setup();
      const AppWithFailingPage = await importAppWith({
        page: '../pages/NotFound/index.ts',
        factory: () => {
          throw CHUNK_ERROR;
        },
      });
      window.history.pushState({}, '', '/page-inconnue');
      render(<AppWithFailingPage />);

      expect(
        await screen.findByRole('heading', { name: 'Une erreur est survenue' }),
      ).toBeInTheDocument();

      await user.click(screen.getByRole('link', { name: 'EN – English' }));

      expect(screen.getByRole('heading', { name: 'Something went wrong' })).toBeInTheDocument();
      expect(screen.getByRole('button', { name: 'Reload the page' })).toBeInTheDocument();

      await openMenu({ user, name: 'Open menu' });
      await user.click(screen.getByRole('link', { name: 'Experience' }));

      expect(await screen.findByRole('region', { name: 'Experience' })).toBeInTheDocument();
      expect(
        screen.queryByRole('heading', { name: 'Something went wrong' }),
      ).not.toBeInTheDocument();
    });
  });

  describe('language', () => {
    beforeEach(() => {
      document.head.innerHTML = '<meta name="description" content="" />';
      window.history.pushState({}, '', '/');
    });

    afterEach(async () => {
      // Unmounts first, so that the language reset below updates no mounted page
      cleanup();
      vi.restoreAllMocks();
      localStorage.clear();
      await reloadI18n();
    });

    it('opens in French on a first visit', async () => {
      await reloadI18n();
      render(<App />);

      expect(screen.getByRole('heading', HOME_TITLE)).toBeInTheDocument();
      expect(document.documentElement.lang).toBe('fr');
      expect(document.title).toBe('Issoufi ADAM - Développeur Fullstack Senior');
    });

    it('opens an English URL in English, metadata included', async () => {
      window.history.pushState({}, '', '/en/');

      await reloadI18n();
      render(<App />);

      expect(screen.getByRole('heading', ENGLISH_HOME_TITLE)).toBeInTheDocument();
      expect(screen.getByRole('link', { name: 'EN – English' })).toHaveAttribute(
        'aria-current',
        'true',
      );
      expect(document.documentElement.lang).toBe('en');
      expect(document.title).toBe('Issoufi ADAM - Senior Fullstack Developer');
      expect(description()).toMatch(
        /^Senior fullstack developer \(Node\.js, TypeScript, React\) with \d+ years of experience\.$/,
      );
    });

    it('moves the focus to the heading of the English page with "Skip to content"', async () => {
      const user = userEvent.setup();
      window.history.pushState({}, '', '/en/');
      await reloadI18n();
      render(<App />);
      const heading = screen.getByRole('heading', ENGLISH_HOME_TITLE);

      await user.tab();
      expect(screen.getByRole('link', { name: 'Skip to content' })).toHaveFocus();
      await user.keyboard('{Enter}');

      expect(heading).toHaveFocus();
    });

    it('opens the root at the English home page when English was chosen before', async () => {
      localStorage.setItem(LANGUAGE_STORAGE_KEY, 'en');

      await reloadI18n();
      render(<App />);

      expect(window.location.pathname).toBe('/en/');
      expect(screen.getByRole('link', { name: 'Projects', hidden: true })).toHaveAttribute(
        'href',
        '/en/#projects',
      );
      expect(document.documentElement.lang).toBe('en');
    });

    it('keeps the section of a shared root URL when it opens it in the language chosen before', async () => {
      localStorage.setItem(LANGUAGE_STORAGE_KEY, 'en');
      window.history.pushState({}, '', '/#contact');

      await reloadI18n();
      render(<App />);

      expect(window.location.pathname + window.location.hash).toBe('/en/#contact');
      expect(screen.getByRole('region', { name: 'Contact' })).toBeInTheDocument();
    });

    it('opens a French URL other than the root in French, whatever the language chosen before', async () => {
      localStorage.setItem(LANGUAGE_STORAGE_KEY, 'en');
      window.history.pushState({}, '', '/page-inconnue');

      await reloadI18n();
      render(<App />);

      expect(window.location.pathname).toBe('/page-inconnue');
      expect(await screen.findByText('La page /page-inconnue n’existe pas.')).toBeInTheDocument();
      expect(document.documentElement.lang).toBe('fr');
    });

    it('opens the root in French when the browser blocks the storage', async () => {
      localStorage.setItem(LANGUAGE_STORAGE_KEY, 'en');
      vi.spyOn(window, 'localStorage', 'get').mockImplementation(() => {
        throw new DOMException('The operation is insecure.', 'SecurityError');
      });

      await reloadI18n();
      render(<App />);

      expect(window.location.pathname).toBe('/');
      expect(screen.getByRole('heading', HOME_TITLE)).toBeInTheDocument();
      expect(document.documentElement.lang).toBe('fr');
    });

    it('switches the URL and the language with the toggle, and back with the back button', async () => {
      const user = userEvent.setup();
      window.history.pushState({}, '', '/#projects');
      render(<App />);

      await user.click(screen.getByRole('link', { name: 'EN – English' }));

      expect(window.location.pathname + window.location.hash).toBe('/en/#projects');
      expect(screen.getByRole('heading', ENGLISH_HOME_TITLE)).toBeInTheDocument();
      expect(document.title).toBe('Issoufi ADAM - Senior Fullstack Developer');
      // Only the language changed: the focus stays on the toggle
      expect(screen.getByRole('link', { name: 'EN – English' })).toHaveFocus();

      await act(async () => window.history.back());

      expect(await screen.findByRole('heading', HOME_TITLE)).toBeInTheDocument();
      expect(window.location.pathname + window.location.hash).toBe('/#projects');
      expect(document.documentElement.lang).toBe('fr');
    });

    it('keeps the English page when following the links of its menu', async () => {
      const user = userEvent.setup();
      window.history.pushState({}, '', '/en/');
      render(<App />);

      await openMenu({ user, name: 'Open menu' });
      await user.click(screen.getByRole('link', { name: 'Experience' }));

      expect(window.location.pathname + window.location.hash).toBe('/en/#experiences');
      expect(screen.getByRole('region', { name: 'Experience' })).toHaveFocus();
      expect(document.documentElement.lang).toBe('en');
    });
  });
});

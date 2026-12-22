import { act } from '@testing-library/react';
import { StrictMode } from 'react';
import { hydrateRoot } from 'react-dom/client';
import { prerender } from 'react-dom/static';

import App from './App/App.tsx';
import { DEFAULT_LANGUAGE, LANGUAGES } from './i18n/constants.ts';
import i18n from './i18n/index.ts';
import { localizePath } from './i18n/utils.ts';
import { CONTACT_EMAIL, CONTACT_EMAIL_URL } from './constants/profiles.ts';
import { BUILD_MONTH_START } from './hooks/useToday/constants.ts';
import { prerenderPage } from './prerender.tsx';
import { getNotFoundFiles, getPageFiles, HOME_PAGE, LEGAL_PAGE } from './utils/pages.ts';

/**
 * Date of the visitor, a year and two months after the build, so that the year of the footer that
 * the browser computes differs from that of the page that the build rendered.
 */
const VISITOR_DATE = new Date(
  BUILD_MONTH_START.getFullYear() + 1,
  BUILD_MONTH_START.getMonth() + 2,
  15,
);

/**
 * Error that the projects section throws while `failure.error` holds it, for the failing
 * renders.
 */
const failure = vi.hoisted(() => ({ error: undefined }));

vi.mock('./pages/Home/Projects/Projects.tsx', async importOriginal => {
  const { default: OriginalProjects } = await importOriginal();
  /** The projects section, or the error of `failure` thrown in its place. */
  const Projects = () => {
    if (failure.error) throw failure.error;
    return <OriginalProjects />;
  };
  return { default: Projects };
});

/** Path of no page, which Cloudflare Pages answers with the not found page of its language. */
const UNKNOWN_PATH = '/page-inconnue';

/** Tells whether React took over a node of the page when it hydrated it: it then holds a fiber. */
const isHydratedNode = node =>
  node !== null && Object.keys(node).some(key => key.startsWith('__reactFiber$'));

/**
 * Warning of React in development when the browser renders a context that the build rendered in
 * the same process, as only a test does: both renderers mark the contexts that they render.
 */
const MULTIPLE_RENDERERS_WARNING = 'Detected multiple renderers concurrently rendering';

/**
 * Renders nothing with the renderer of `prerender`, which gives the contexts that the last page
 * left set, such as that of the router, their default values back: it only does so when it renders
 * again, in a process that never renders in the browser too.
 */
const resetServerContexts = () => prerender(null);

/** Root of the page that the last test hydrated, unmounted after it, even when it fails. */
let hydratedRoot;

/**
 * Messages that React logged through `consoleError`, a spy of `console.error`, while it hydrated a
 * page, but the warning of the test itself: it warns of an element or an attribute that differs,
 * which it does not repair.
 */
const getHydrationWarnings = consoleError =>
  consoleError.mock.calls
    .map(data => data.join(' '))
    .filter(warning => !warning.includes(MULTIPLE_RENDERERS_WARNING));

/**
 * Hydrates `html`, the page that the build rendered at `path`, with the app at that path, as the
 * browser of a visitor does, a visitor who comes a year after the build, and collects the errors
 * that React recovers from, such as a text that differs.
 */
const hydratePage = async ({ path, html }) => {
  await resetServerContexts();
  vi.useFakeTimers({ toFake: ['Date'] });
  vi.setSystemTime(VISITOR_DATE);
  window.history.replaceState(null, '', path);
  const container = document.body.appendChild(document.createElement('div'));
  container.innerHTML = html;
  const recoverableErrors = [];
  await act(async () => {
    hydratedRoot = hydrateRoot(
      container,
      <StrictMode>
        <App />
      </StrictMode>,
      { onRecoverableError: error => recoverableErrors.push(error) },
    );
  });
  return { container, recoverableErrors };
};

describe('prerenderPage', () => {
  afterEach(async () => {
    act(() => hydratedRoot?.unmount());
    hydratedRoot = undefined;
    vi.useRealTimers();
    localStorage.clear();
    failure.error = undefined;
    window.history.replaceState(null, '', '/');
    await i18n.changeLanguage(DEFAULT_LANGUAGE);
    document.body.replaceChildren();
  });

  describe.each(getPageFiles())('at $path', ({ path, language }) => {
    it('renders the page, its lazily loaded part included, in the language of its path', async () => {
      const { html } = await prerenderPage(path);
      const container = document.createElement('div');
      container.innerHTML = html;

      expect(container.querySelectorAll('main')).toHaveLength(1);
      expect(container.querySelectorAll('h1')).toHaveLength(1);
      expect(i18n.language).toBe(language);
      // Every boundary in place, with no script to move it there, which the policy would block
      expect(html).not.toContain('<script');
      expect(html).not.toContain('<template');
    });

    it('collects the styles that the page uses, without the links that preload its images', async () => {
      const { html, styleTags } = await prerenderPage(path);

      expect(styleTags).toMatch(/^<style data-styled="true"/);
      expect(html).not.toMatch(/^<link/);
    });

    it('hydrates in the browser at its path without a difference, keeping its elements', async () => {
      const consoleError = vi.spyOn(console, 'error').mockImplementation(() => {});
      const { html } = await prerenderPage(path);
      const { container, recoverableErrors } = await hydratePage({ path, html });
      const main = container.querySelector('main');

      await vi.waitFor(() => expect(isHydratedNode(container.querySelector('main'))).toBe(true));

      expect(container.querySelector('main')).toBe(main);
      expect(recoverableErrors).toEqual([]);
      expect(getHydrationWarnings(consoleError)).toEqual([]);
    });
  });

  it.each(LANGUAGES)(
    'keeps the address of the legal page in %s from the email rewriting of Cloudflare, and leaves the home page as it is',
    async language => {
      const legal = await prerenderPage(localizePath({ path: LEGAL_PAGE.path, language }));
      const home = await prerenderPage(localizePath({ path: HOME_PAGE.path, language }));
      const [, keptHtml] = legal.html.match(/<!--email_off-->(.*?)<!--\/email_off-->/) ?? [];
      const restOfPage = legal.html.replace(keptHtml, '');

      expect(keptHtml).toContain(`href="${CONTACT_EMAIL_URL}"`);
      expect(keptHtml).toContain(`>${CONTACT_EMAIL}</a>`);
      expect(restOfPage).not.toContain(CONTACT_EMAIL);
      expect(home.html).not.toContain('email_off');
    },
  );

  it('writes the year of the build in the footer, then that of the visitor', async () => {
    const [buildYear, visitorYear] = [BUILD_MONTH_START, VISITOR_DATE].map(date =>
      date.getFullYear(),
    );
    const { html } = await prerenderPage('/');

    const { container } = await hydratePage({ path: '/', html });

    expect(buildYear).not.toBe(visitorYear);
    expect(html).toContain(`© ${buildYear} Issoufi ADAM`);
    await vi.waitFor(() =>
      expect(container.querySelector('footer')).toHaveTextContent(`© ${visitorYear} Issoufi ADAM`),
    );
  });

  describe.each(getNotFoundFiles())('at $path, the not found page', ({ path, language }) => {
    it('renders the not found page, which names no path', async () => {
      const { html } = await prerenderPage(path);

      expect(html).toContain('404');
      expect(html).not.toContain(path);
    });

    it('hydrates without a difference at a path of no page, which it answers', async () => {
      const consoleError = vi.spyOn(console, 'error').mockImplementation(() => {});
      const { html } = await prerenderPage(path);
      const { container, recoverableErrors } = await hydratePage({
        path: localizePath({ path: UNKNOWN_PATH, language }),
        html,
      });

      await vi.waitFor(() => expect(isHydratedNode(container.querySelector('main'))).toBe(true));

      expect(recoverableErrors).toEqual([]);
      expect(getHydrationWarnings(consoleError)).toEqual([]);
    });
  });

  it('throws the first error of a page that fails to render, rather than write it', async () => {
    failure.error = new Error('The projects failed to render');
    vi.spyOn(console, 'error').mockImplementation(() => {});

    await expect(prerenderPage('/')).rejects.toThrow('The projects failed to render');
  });
});

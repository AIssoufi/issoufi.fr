import { lazy, Suspense } from 'react';
import { Route, Routes } from 'react-router';
import { ThemeProvider } from 'styled-components';

import { LANGUAGES, ROOT_PATH } from '../i18n/constants.ts';
import { localizePath } from '../i18n/utils.ts';
import { Home } from '../pages/Home/index.ts';
import { GlobalStyle, theme } from '../theme/index.ts';
import { LEGAL_PAGE } from '../utils/pages.ts';
import AppRouter from './AppRouter/index.ts';
import DocumentMeta from './DocumentMeta/index.ts';
import Footer from './Footer/index.ts';
import { useReloadOnStaleChunk } from './hooks/useReloadOnStaleChunk/index.ts';
import PageHeadingFocus from './PageHeadingFocus/index.ts';
import PointerField from './PointerField/index.ts';
import RouteErrorBoundary from './RouteErrorBoundary/index.ts';
import Sidebar from './Sidebar/index.ts';
import SkipLink from './SkipLink/index.ts';
import UrlLanguage from './UrlLanguage/index.ts';
import { keepPendingWhileReloading } from './utils.ts';

import { Content, WebApp } from './App.styled.ts';

// The legal and not found pages are loaded on their first visit, each from its own chunk, so the
// home page only downloads its own code. Import them from their folders, never through a shared
// barrel, which would put them back in the main bundle. They stay loading while the page reloads
// for a missing chunk.
const Legal = lazy(() => import('../pages/Legal/index.ts').then(keepPendingWhileReloading));
const NotFound = lazy(() => import('../pages/NotFound/index.ts').then(keepPendingWhileReloading));

/**
 * Root of the application: the design-token theme and global styles, the router, the document
 * metadata, the skip link to the content (see {@link SkipLink}), then the header (see
 * {@link Sidebar}) beside the routes and the footer under them. The site is one home page in each
 * language, at `/` and behind the prefix of each other language (`/en/`), whose sections the menu
 * of the header scrolls to, and a legal page beside it ({@link LEGAL_PAGE}), which the footer links
 * to; the texts follow the language of the URL (see {@link UrlLanguage}).
 * Unknown paths render {@link NotFound}, loaded on its first visit, at the requested URL, in the
 * language of its prefix, without redirecting; the header stays on screen meanwhile. The routes
 * match with case, as Cloudflare Pages serves the files: `/EN/` is not found either. Reloads the
 * page once when the site was deployed again since it was opened (see
 * {@link useReloadOnStaleChunk}). A page that fails to render or to load shows an error with a
 * reload button beside the header, which stays usable (see {@link RouteErrorBoundary}). After a
 * navigation by link, the heading of the new page or section takes the keyboard focus, unless only
 * the language changed (see {@link PageHeadingFocus}). The build renders it at the path of each
 * page, which the browser then hydrates (see {@link AppRouter}).
 */
function App({ location }: AppProps) {
  useReloadOnStaleChunk();

  return (
    <ThemeProvider theme={theme}>
      <GlobalStyle />
      <AppRouter location={location}>
        <UrlLanguage />
        <DocumentMeta />
        <SkipLink />
        <PointerField />
        <WebApp data-testid="app">
          <Sidebar />
          <Content>
            <RouteErrorBoundary>
              <Suspense fallback={null}>
                <Routes>
                  {LANGUAGES.map(language => (
                    <Route
                      key={language}
                      path={localizePath({ path: ROOT_PATH, language })}
                      caseSensitive
                    >
                      <Route
                        index
                        element={<Home />}
                      />
                      <Route
                        path={LEGAL_PAGE.path.slice(1)}
                        caseSensitive
                        element={<Legal />}
                      />
                      <Route
                        path="*"
                        element={<NotFound />}
                      />
                    </Route>
                  ))}
                </Routes>
                <PageHeadingFocus />
              </Suspense>
            </RouteErrorBoundary>
            <Footer />
          </Content>
        </WebApp>
      </AppRouter>
    </ThemeProvider>
  );
}

export default App;

/** Props of {@link App}. */
interface AppProps {
  /**
   * Path of the page to render, such as `/en/`, when the build prerenders it
   * (`src/prerender.tsx`). Missing, the routes follow the address of the browser.
   */
  location?: string;
}

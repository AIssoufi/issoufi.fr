import { useEffect, useRef } from 'react';
import { NavigationType, useLocation, useNavigationType } from 'react-router';

import { focusFragmentTarget, focusPageHeading, showPageTop } from '../utils.ts';
import { isLanguageSwitch } from './utils.ts';

/**
 * Moves the keyboard focus after each navigation by link to the element that the fragment of the
 * new URL names, such as the section of the home page that a link of the menu leads to, which it
 * scrolls to the top (see {@link focusFragmentTarget}), or else to the heading of the new page
 * (see {@link focusPageHeading}), which it shows from its top (see {@link showPageTop}), so that
 * keyboard and screen reader users start where they chose, instead of the focus falling back to
 * `<body>` when the link that had it disappears, as in the mobile menu. Leaves the scroll and the
 * focus to the browser on the first load and on its back and forward buttons, as for a page of its
 * own, and where they are when only the language of the page changed, on the language toggle (see
 * {@link isLanguageSwitch}). Renders nothing.
 *
 * Must be placed inside the router, after the routes and inside their `Suspense` boundary: it is
 * then shown with the new page, so it runs once that page has its heading, even when the page
 * had to load its chunk first.
 *
 * @example
 * <Suspense fallback={null}>
 *   <Routes>…</Routes>
 *   <PageHeadingFocus />
 * </Suspense>
 */
const PageHeadingFocus = () => {
  // The key changes with every navigation, even to the current path
  const { hash, key, pathname } = useLocation();
  const navigationType = useNavigationType();
  const previousPathnameRef = useRef(pathname);

  useEffect(() => {
    const previousPathname = previousPathnameRef.current;
    previousPathnameRef.current = pathname;

    const isLinkNavigation = navigationType !== NavigationType.Pop;
    const isNewPage = !isLanguageSwitch({ from: previousPathname, to: pathname });
    if (!isLinkNavigation || !isNewPage) return;

    const isFragmentFocused = focusFragmentTarget({ hash });
    if (isFragmentFocused) return;

    focusPageHeading({ preventScroll: true });
    return showPageTop();
  }, [hash, key, navigationType, pathname]);

  return null;
};

export default PageHeadingFocus;

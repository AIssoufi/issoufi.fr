import { useSyncExternalStore } from 'react';

/** Listens to the `load` event of the window, which ends the first load of the page. */
const subscribe = (onStoreChange: () => void) => {
  window.addEventListener('load', onStoreChange);
  return () => window.removeEventListener('load', onStoreChange);
};

/** In the browser: whether the page and the files of its first screen have loaded. */
const getSnapshot = () => document.readyState === 'complete';

/** In the render of a page at build time, and while the browser hydrates it: not loaded yet. */
const getServerSnapshot = () => false;

/**
 * Tells whether the first load of the page has ended (its `load` event), and renders again once
 * it does. A component starts a download that the first screen does not need, such as an animation,
 * only then, so that it never slows that screen down.
 *
 * @returns `false` at build time, during the hydration and until the `load` event, `true` after
 * it.
 *
 * @example
 * const isPageLoaded = useIsPageLoaded();
 * return isPageLoaded && <img src="/fanal-960.avif" alt="" />;
 */
export function useIsPageLoaded(): boolean {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}

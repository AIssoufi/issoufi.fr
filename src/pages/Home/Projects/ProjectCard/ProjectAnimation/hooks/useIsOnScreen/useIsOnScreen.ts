import { useEffect, useState } from 'react';

/** Parameters of {@link useIsOnScreen}. */
interface UseIsOnScreenParams {
  /** Element to watch, such as one from a callback ref. Nothing is watched without one. */
  element?: Element | null;
}

/** What the observer last reported, and of which element, so that a report never outlives it. */
interface Report {
  /** Element that the report is about. */
  target: Element;
  /** Whether at least one pixel of it showed on the screen. */
  isOnScreen: boolean;
}

/**
 * Tells whether an element shows on the screen, even by one pixel, and renders again when it
 * enters or leaves it. An `IntersectionObserver` watches it, and stops on unmount or when the
 * element changes.
 *
 * @returns `false` without an element, until the observer first reports, and where the browser
 * has no `IntersectionObserver`, such as jsdom.
 *
 * @example
 * const [frame, setFrame] = useState<HTMLDivElement | null>(null);
 * const isOnScreen = useIsOnScreen({ element: frame });
 * return <div ref={setFrame}>{isOnScreen ? 'On screen' : 'Off screen'}</div>;
 */
export function useIsOnScreen({ element }: UseIsOnScreenParams = {}): boolean {
  const [report, setReport] = useState<Report | null>(null);

  useEffect(() => {
    const canObserve = element instanceof Element && typeof IntersectionObserver === 'function';
    if (!canObserve) return undefined;

    const observer = new IntersectionObserver(entries => {
      const lastEntry = entries.at(-1);
      if (lastEntry) setReport({ target: element, isOnScreen: lastEntry.isIntersecting });
    });
    observer.observe(element);

    return () => observer.disconnect();
  }, [element]);

  const isReportOfElement = report !== null && report.target === element;
  return isReportOfElement && report.isOnScreen;
}

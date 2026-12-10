import { act } from '@testing-library/react';

/** Parameters of `setOnScreen`, returned by {@link stubIntersectionObserver}. */
interface SetOnScreenParams {
  /** Element that enters or leaves the screen. */
  element: Element;
  /** Whether it shows on the screen now. */
  isOnScreen: boolean;
}

/** Parameters of `isObserved`, returned by {@link stubIntersectionObserver}. */
interface IsObservedParams {
  /** Element to look for. */
  element: Element;
}

/**
 * Replaces `IntersectionObserver`, which jsdom lacks, with a stub that never reports on its own:
 * the test tells when an element enters or leaves the screen. Specs undo it with
 * `vi.unstubAllGlobals()`.
 *
 * @returns `setOnScreen`, which reports the new state of an element to each observer that watches
 * it, in `act`, as a scroll would, and `isObserved`, which tells whether an observer watches an
 * element, until it stops watching it or disconnects.
 *
 * @example
 * const { setOnScreen } = stubIntersectionObserver();
 * const { container } = render(<ProjectAnimation files={FILES} />);
 * setOnScreen({ element: container.firstElementChild, isOnScreen: true });
 */
export const stubIntersectionObserver = () => {
  const observers = new Set<FakeIntersectionObserver>();

  /** An observer that watches the elements it is given, and reports what the test tells it. */
  class FakeIntersectionObserver {
    /** Function that the code under test gave the observer, which each report calls. */
    readonly callback: IntersectionObserverCallback;
    /** Elements that the observer watches, until it stops watching them or disconnects. */
    readonly elements = new Set<Element>();

    constructor(callback: IntersectionObserverCallback) {
      this.callback = callback;
      observers.add(this);
    }

    /** Watches an element, as the browser observer does. */
    observe(element: Element) {
      this.elements.add(element);
    }

    /** Stops watching an element. */
    unobserve(element: Element) {
      this.elements.delete(element);
    }

    /** Stops watching every element, and leaves the observers that `setOnScreen` reports to. */
    disconnect() {
      this.elements.clear();
      observers.delete(this);
    }

    /** Gives no pending entry: the stub reports each one at once. */
    takeRecords(): IntersectionObserverEntry[] {
      return [];
    }

    /** Calls the callback with one entry for the element, as the browser does after a scroll. */
    report({ element, isOnScreen }: SetOnScreenParams) {
      const entry = { target: element, isIntersecting: isOnScreen } as IntersectionObserverEntry;
      this.callback([entry], this as unknown as IntersectionObserver);
    }
  }
  vi.stubGlobal('IntersectionObserver', FakeIntersectionObserver);

  const watchersOf = (element: Element) =>
    [...observers].filter(observer => observer.elements.has(element));

  const setOnScreen = ({ element, isOnScreen }: SetOnScreenParams) => {
    act(() => watchersOf(element).forEach(observer => observer.report({ element, isOnScreen })));
  };
  const isObserved = ({ element }: IsObservedParams) => watchersOf(element).length > 0;

  return { setOnScreen, isObserved };
};

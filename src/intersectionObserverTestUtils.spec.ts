import { stubIntersectionObserver } from './intersectionObserverTestUtils.ts';

describe('stubIntersectionObserver', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('gives jsdom an IntersectionObserver', () => {
    expect(globalThis.IntersectionObserver).toBeUndefined();

    stubIntersectionObserver();

    expect(typeof globalThis.IntersectionObserver).toBe('function');
  });

  it('reports to the observers of an element only, never on its own', () => {
    const { setOnScreen } = stubIntersectionObserver();
    const watched = document.createElement('div');
    const other = document.createElement('div');
    const callback = vi.fn();
    new IntersectionObserver(callback).observe(watched);

    expect(callback).not.toHaveBeenCalled();

    setOnScreen({ element: other, isOnScreen: true });
    expect(callback).not.toHaveBeenCalled();

    setOnScreen({ element: watched, isOnScreen: true });
    expect(callback).toHaveBeenCalledTimes(1);
    expect(callback.mock.calls[0][0]).toEqual([{ target: watched, isIntersecting: true }]);

    setOnScreen({ element: watched, isOnScreen: false });
    expect(callback.mock.calls[1][0]).toEqual([{ target: watched, isIntersecting: false }]);
  });

  it('tells whether an element is observed, until it is no longer', () => {
    const { isObserved, setOnScreen } = stubIntersectionObserver();
    const element = document.createElement('div');
    const callback = vi.fn();
    const observer = new IntersectionObserver(callback);

    expect(isObserved({ element })).toBe(false);
    observer.observe(element);
    expect(isObserved({ element })).toBe(true);
    observer.unobserve(element);
    expect(isObserved({ element })).toBe(false);

    observer.observe(element);
    observer.disconnect();
    expect(isObserved({ element })).toBe(false);
    setOnScreen({ element, isOnScreen: true });
    expect(callback).not.toHaveBeenCalled();
  });

  it('has no pending records', () => {
    stubIntersectionObserver();

    expect(new IntersectionObserver(vi.fn()).takeRecords()).toEqual([]);
  });
});

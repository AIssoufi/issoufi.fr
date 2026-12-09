import { act, renderHook } from '@testing-library/react';

import { stubIntersectionObserver } from '../../../../../../../intersectionObserverTestUtils.ts';
import { useIsOnScreen } from './useIsOnScreen.ts';

describe('useIsOnScreen', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('is off the screen until the observer reports', () => {
    stubIntersectionObserver();
    const element = document.createElement('div');

    const { result } = renderHook(() => useIsOnScreen({ element }));

    expect(result.current).toBe(false);
  });

  it('follows the element as it enters and leaves the screen', () => {
    const { setOnScreen } = stubIntersectionObserver();
    const element = document.createElement('div');
    const { result } = renderHook(() => useIsOnScreen({ element }));

    setOnScreen({ element, isOnScreen: true });
    expect(result.current).toBe(true);

    setOnScreen({ element, isOnScreen: false });
    expect(result.current).toBe(false);
  });

  it('watches the new element when it changes, and forgets what the old one reported', () => {
    const { isObserved, setOnScreen } = stubIntersectionObserver();
    const first = document.createElement('div');
    const second = document.createElement('div');
    const { result, rerender } = renderHook(({ element }) => useIsOnScreen({ element }), {
      initialProps: { element: first },
    });
    setOnScreen({ element: first, isOnScreen: true });

    rerender({ element: second });

    expect(result.current).toBe(false);
    expect(isObserved({ element: first })).toBe(false);
    expect(isObserved({ element: second })).toBe(true);
    setOnScreen({ element: second, isOnScreen: true });
    expect(result.current).toBe(true);
  });

  it('stops watching on unmount', () => {
    const { isObserved } = stubIntersectionObserver();
    const element = document.createElement('div');
    const { unmount } = renderHook(() => useIsOnScreen({ element }));
    expect(isObserved({ element })).toBe(true);

    unmount();

    expect(isObserved({ element })).toBe(false);
  });

  it('keeps what it knew when the observer reports no entry', () => {
    const callbacks: IntersectionObserverCallback[] = [];
    vi.stubGlobal(
      'IntersectionObserver',
      class {
        observe = vi.fn();
        disconnect = vi.fn();
        constructor(callback: IntersectionObserverCallback) {
          callbacks.push(callback);
        }
      },
    );
    const element = document.createElement('div');
    const { result } = renderHook(() => useIsOnScreen({ element }));
    const report = (entries: Partial<IntersectionObserverEntry>[]) =>
      act(() =>
        callbacks.at(-1)?.(entries as IntersectionObserverEntry[], {} as IntersectionObserver),
      );

    report([{ target: element, isIntersecting: true }]);
    report([]);

    expect(callbacks).toHaveLength(1);
    expect(result.current).toBe(true);
  });

  it('is off the screen where the browser has no IntersectionObserver', () => {
    const element = document.createElement('div');

    const { result } = renderHook(() => useIsOnScreen({ element }));

    expect(globalThis.IntersectionObserver).toBeUndefined();
    expect(result.current).toBe(false);
  });

  it.each([
    ['null', null],
    ['undefined', undefined],
    ['no element', { nodeType: 1 }],
  ])('watches nothing for %s', (_, element) => {
    stubIntersectionObserver();

    // A value of another type, as plain JavaScript could pass
    const { result } = renderHook(() => useIsOnScreen({ element: element as Element | null }));

    expect(result.current).toBe(false);
  });

  it('watches nothing without parameters', () => {
    stubIntersectionObserver();

    const { result } = renderHook(() => useIsOnScreen());

    expect(result.current).toBe(false);
  });
});

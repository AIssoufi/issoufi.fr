import { act, renderHook } from '@testing-library/react';

import { setReadyState } from '../../../../../../../pageLoadTestUtils.ts';
import { useIsPageLoaded } from './useIsPageLoaded.ts';

describe('useIsPageLoaded', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('is loaded once the page has loaded', () => {
    setReadyState('complete');

    const { result } = renderHook(() => useIsPageLoaded());

    expect(result.current).toBe(true);
  });

  it.each(['loading', 'interactive'] as const)(
    'waits for the load event while the page is %s',
    readyState => {
      setReadyState(readyState);
      const { result } = renderHook(() => useIsPageLoaded());
      expect(result.current).toBe(false);

      setReadyState('complete');
      act(() => {
        window.dispatchEvent(new Event('load'));
      });

      expect(result.current).toBe(true);
    },
  );

  it('stops listening on unmount', () => {
    setReadyState('loading');
    const removeEventListener = vi.spyOn(window, 'removeEventListener');
    const { unmount } = renderHook(() => useIsPageLoaded());

    unmount();

    expect(removeEventListener).toHaveBeenCalledWith('load', expect.any(Function));
  });
});

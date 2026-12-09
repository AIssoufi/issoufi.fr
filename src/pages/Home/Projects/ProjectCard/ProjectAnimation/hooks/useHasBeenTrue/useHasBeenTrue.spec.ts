import { renderHook } from '@testing-library/react';

import { useHasBeenTrue } from './useHasBeenTrue.ts';

describe('useHasBeenTrue', () => {
  it('is false while the value has never been true', () => {
    const { result, rerender } = renderHook(props => useHasBeenTrue(props), {
      initialProps: { value: false },
    });
    expect(result.current).toBe(false);

    rerender({ value: false });

    expect(result.current).toBe(false);
  });

  it('is true from the first render where the value is true', () => {
    const { result } = renderHook(() => useHasBeenTrue({ value: true }));

    expect(result.current).toBe(true);
  });

  it('stays true once the value goes back to false', () => {
    const { result, rerender } = renderHook(props => useHasBeenTrue(props), {
      initialProps: { value: false },
    });

    rerender({ value: true });
    expect(result.current).toBe(true);

    rerender({ value: false });
    expect(result.current).toBe(true);
  });

  it.each([
    ['undefined', undefined],
    ['null', null],
    ['a number', 1],
    ['a text', 'true'],
    ['an object', {}],
  ])('counts only true, not %s', (_, value) => {
    // A value of another type, as plain JavaScript could pass
    const { result } = renderHook(() => useHasBeenTrue({ value: value as boolean }));

    expect(result.current).toBe(false);
  });

  it('is false without parameters', () => {
    const { result } = renderHook(() => useHasBeenTrue());

    expect(result.current).toBe(false);
  });
});

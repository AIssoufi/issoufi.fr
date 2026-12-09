import { act, renderHook } from '@testing-library/react';

import { useHasStayedTrue } from './useHasStayedTrue.ts';

/** Duration of the tests, in milliseconds. */
const DURATION_MS = 750;

/** Lets time pass, and the timers that it reaches run. */
const advanceTime = (ms: number) => {
  act(() => {
    vi.advanceTimersByTime(ms);
  });
};

describe('useHasStayedTrue', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('is false without parameters', () => {
    const { result } = renderHook(() => useHasStayedTrue());
    advanceTime(DURATION_MS);

    expect(result.current).toBe(false);
  });

  it('turns true once the value has been true for the whole duration', () => {
    const { result } = renderHook(() => useHasStayedTrue({ value: true, durationMs: DURATION_MS }));

    advanceTime(DURATION_MS - 1);
    expect(result.current).toBe(false);

    advanceTime(1);
    expect(result.current).toBe(true);
  });

  it('stays false when the value ends before the duration, even once it has passed', () => {
    const { result, rerender } = renderHook(props => useHasStayedTrue(props), {
      initialProps: { value: true, durationMs: DURATION_MS },
    });
    advanceTime(DURATION_MS - 1);

    rerender({ value: false, durationMs: DURATION_MS });
    advanceTime(DURATION_MS);

    expect(result.current).toBe(false);
  });

  it('turns false as soon as the value ends, in the same render', () => {
    const { result, rerender } = renderHook(props => useHasStayedTrue(props), {
      initialProps: { value: true, durationMs: DURATION_MS },
    });
    advanceTime(DURATION_MS);

    rerender({ value: false, durationMs: DURATION_MS });

    expect(result.current).toBe(false);
  });

  it('waits the whole duration again when the value holds anew', () => {
    const { result, rerender } = renderHook(props => useHasStayedTrue(props), {
      initialProps: { value: true, durationMs: DURATION_MS },
    });
    advanceTime(DURATION_MS);
    rerender({ value: false, durationMs: DURATION_MS });

    rerender({ value: true, durationMs: DURATION_MS });
    expect(result.current).toBe(false);
    advanceTime(DURATION_MS - 1);
    expect(result.current).toBe(false);

    advanceTime(1);
    expect(result.current).toBe(true);
  });

  it.each([
    ['undefined', undefined],
    ['null', null],
    ['a number', 1],
    ['a text', 'true'],
    ['an object', {}],
  ])('never turns true for %s', (_, value) => {
    const { result } = renderHook(() =>
      useHasStayedTrue({ value: value as never, durationMs: DURATION_MS }),
    );

    advanceTime(DURATION_MS);

    expect(result.current).toBe(false);
  });

  it.each([
    ['no duration', undefined],
    ['0', 0],
    ['a negative duration', -DURATION_MS],
    ['NaN', Number.NaN],
    ['an infinite duration', Number.POSITIVE_INFINITY],
    ['a text', '750'],
  ])('waits for the next turn of the event loop only for %s', (_, durationMs) => {
    const { result } = renderHook(() =>
      useHasStayedTrue({ value: true, durationMs: durationMs as never }),
    );
    expect(result.current).toBe(false);

    advanceTime(0);

    expect(result.current).toBe(true);
  });

  it('leaves no timer behind once unmounted', () => {
    const { unmount } = renderHook(() =>
      useHasStayedTrue({ value: true, durationMs: DURATION_MS }),
    );

    unmount();

    expect(vi.getTimerCount()).toBe(0);
  });
});

import { act, renderHook } from '@testing-library/react';

import { COPIED_FEEDBACK_MS } from '../../constants.ts';
import { useCopyToClipboard } from './useCopyToClipboard.ts';
import { stubClipboard } from '../../../../../../clipboardTestUtils.ts';

const EMAIL = 'contact@issoufi.fr';

/** Calls `copy` as a click would, and waits for the answer of the clipboard. */
const copyWith = async (result: { current: ReturnType<typeof useCopyToClipboard> }) => {
  await act(() => result.current.copy());
};

/** Lets the fake time run, as the visitor waits. */
const wait = (ms: number) =>
  act(() => {
    vi.advanceTimersByTime(ms);
  });

describe('useCopyToClipboard', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
    stubClipboard();
  });

  it('is not copied before any copy', () => {
    stubClipboard({ writeText: vi.fn().mockResolvedValue(undefined) });
    const { result } = renderHook(() => useCopyToClipboard({ text: EMAIL }));

    expect(result.current.isCopied).toBe(false);
  });

  it('writes the text to the clipboard and says so', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    stubClipboard({ writeText });
    const { result } = renderHook(() => useCopyToClipboard({ text: EMAIL }));

    await copyWith(result);

    expect(writeText).toHaveBeenCalledExactlyOnceWith(EMAIL);
    expect(result.current.isCopied).toBe(true);
  });

  it(`says so for ${COPIED_FEEDBACK_MS} ms, then no more`, async () => {
    stubClipboard({ writeText: vi.fn().mockResolvedValue(undefined) });
    const { result } = renderHook(() => useCopyToClipboard({ text: EMAIL }));

    await copyWith(result);
    await wait(COPIED_FEEDBACK_MS - 1);
    expect(result.current.isCopied).toBe(true);

    await wait(1);
    expect(result.current.isCopied).toBe(false);
  });

  it('starts the time again on a new copy', async () => {
    stubClipboard({ writeText: vi.fn().mockResolvedValue(undefined) });
    const { result } = renderHook(() => useCopyToClipboard({ text: EMAIL }));

    await copyWith(result);
    await wait(COPIED_FEEDBACK_MS - 100);
    await copyWith(result);
    await wait(COPIED_FEEDBACK_MS - 1);
    expect(result.current.isCopied).toBe(true);

    await wait(1);
    expect(result.current.isCopied).toBe(false);
  });

  it('can copy again once it no longer says so', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    stubClipboard({ writeText });
    const { result } = renderHook(() => useCopyToClipboard({ text: EMAIL }));

    await copyWith(result);
    await wait(COPIED_FEEDBACK_MS);
    await copyWith(result);

    expect(writeText).toHaveBeenCalledTimes(2);
    expect(result.current.isCopied).toBe(true);
  });

  it('waits the given time', async () => {
    stubClipboard({ writeText: vi.fn().mockResolvedValue(undefined) });
    const { result } = renderHook(() => useCopyToClipboard({ text: EMAIL, feedbackMs: 500 }));

    await copyWith(result);
    await wait(499);
    expect(result.current.isCopied).toBe(true);

    await wait(1);
    expect(result.current.isCopied).toBe(false);
  });

  it.each([
    ['a negative time', -1],
    ['NaN', Number.NaN],
  ])('waits the default time for %s', async (_label, feedbackMs) => {
    stubClipboard({ writeText: vi.fn().mockResolvedValue(undefined) });
    const { result } = renderHook(() => useCopyToClipboard({ text: EMAIL, feedbackMs }));

    await copyWith(result);
    await wait(COPIED_FEEDBACK_MS - 1);
    expect(result.current.isCopied).toBe(true);

    await wait(1);
    expect(result.current.isCopied).toBe(false);
  });

  it('never says so when the browser refuses the copy', async () => {
    stubClipboard({
      writeText: vi.fn().mockRejectedValue(new DOMException('Denied', 'NotAllowedError')),
    });
    const { result } = renderHook(() => useCopyToClipboard({ text: EMAIL }));

    await copyWith(result);

    expect(result.current.isCopied).toBe(false);
  });

  it('does nothing without the Clipboard API', async () => {
    stubClipboard();
    const { result } = renderHook(() => useCopyToClipboard({ text: EMAIL }));

    await copyWith(result);

    expect(result.current.isCopied).toBe(false);
  });

  it.each([
    ['a missing text', undefined],
    ['an empty text', ''],
    ['a blank text', ' \n'],
  ])('copies nothing for %s', async (_label, text) => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    stubClipboard({ writeText });
    const { result } = renderHook(() => useCopyToClipboard({ text }));

    await copyWith(result);

    expect(writeText).not.toHaveBeenCalled();
    expect(result.current.isCopied).toBe(false);
  });

  it('copies nothing when called without parameters', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    stubClipboard({ writeText });
    const { result } = renderHook(() => useCopyToClipboard());

    await copyWith(result);

    expect(writeText).not.toHaveBeenCalled();
  });

  it('leaves no timer running after it unmounts', async () => {
    stubClipboard({ writeText: vi.fn().mockResolvedValue(undefined) });
    const { result, unmount } = renderHook(() => useCopyToClipboard({ text: EMAIL }));

    await copyWith(result);
    unmount();

    expect(vi.getTimerCount()).toBe(0);
  });

  it('starts no timer when the copy ends after it unmounts', async () => {
    let answer: () => void = () => {};
    stubClipboard({
      writeText: vi.fn(
        () =>
          new Promise<void>(resolve => {
            answer = resolve;
          }),
      ),
    });
    const { result, unmount } = renderHook(() => useCopyToClipboard({ text: EMAIL }));

    const copying = result.current.copy();
    unmount();
    answer();
    await copying;

    expect(vi.getTimerCount()).toBe(0);
  });
});

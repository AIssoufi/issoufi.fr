import { act, renderHook } from '@testing-library/react';

import { usePlayWhileOnScreen } from './usePlayWhileOnScreen.ts';

/** A video whose `play` and `pause` are spies, since jsdom cannot play one. */
const createVideo = ({ play = vi.fn().mockResolvedValue(undefined) } = {}) => {
  const video = document.createElement('video');
  vi.spyOn(video, 'play').mockImplementation(play);
  const pause = vi.spyOn(video, 'pause').mockImplementation(() => {});
  return { video, play, pause };
};

/** Fires the `playing` event of a video, as the browser does once it starts playing. */
const firePlaying = (video: HTMLVideoElement) =>
  act(() => {
    video.dispatchEvent(new Event('playing'));
  });

describe('usePlayWhileOnScreen', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('plays the video on the screen, and pauses it off the screen', () => {
    const { video, play, pause } = createVideo();
    const { rerender } = renderHook(props => usePlayWhileOnScreen(props), {
      initialProps: { video, isOnScreen: true },
    });
    expect(play).toHaveBeenCalledTimes(1);
    expect(pause).not.toHaveBeenCalled();

    rerender({ video, isOnScreen: false });
    expect(pause).toHaveBeenCalledTimes(1);

    rerender({ video, isOnScreen: true });
    expect(play).toHaveBeenCalledTimes(2);
  });

  it('keeps the video that the visitor paused still, on the screen too, until played again', () => {
    const { video, play, pause } = createVideo();
    const { rerender } = renderHook(props => usePlayWhileOnScreen(props), {
      initialProps: { video, isOnScreen: true, isPaused: false },
    });
    expect(play).toHaveBeenCalledTimes(1);

    rerender({ video, isOnScreen: true, isPaused: true });
    expect(pause).toHaveBeenCalledTimes(1);

    // The card leaves the screen, then comes back: the video stays paused
    rerender({ video, isOnScreen: false, isPaused: true });
    rerender({ video, isOnScreen: true, isPaused: true });
    expect(play).toHaveBeenCalledTimes(1);

    rerender({ video, isOnScreen: true, isPaused: false });
    expect(play).toHaveBeenCalledTimes(2);
  });

  it('plays nothing off the screen when the visitor plays the video again', () => {
    const { video, play } = createVideo();
    const { rerender } = renderHook(props => usePlayWhileOnScreen(props), {
      initialProps: { video, isOnScreen: false, isPaused: true },
    });

    rerender({ video, isOnScreen: false, isPaused: false });

    expect(play).not.toHaveBeenCalled();
  });

  it('keeps telling true for a video that the visitor paused after it played', () => {
    const { video } = createVideo();
    const { result, rerender } = renderHook(props => usePlayWhileOnScreen(props), {
      initialProps: { video, isOnScreen: true, isPaused: false },
    });
    firePlaying(video);

    rerender({ video, isOnScreen: true, isPaused: true });

    expect(result.current).toBe(true);
  });

  it('tells that the video has started playing from its playing event, even paused since', () => {
    const { video } = createVideo();
    const { result, rerender } = renderHook(props => usePlayWhileOnScreen(props), {
      initialProps: { video, isOnScreen: true },
    });
    expect(result.current).toBe(false);

    firePlaying(video);
    expect(result.current).toBe(true);

    rerender({ video, isOnScreen: false });
    expect(result.current).toBe(true);
  });

  it('tells false for a new video until it plays, and forgets the old one', () => {
    const { video: oldVideo } = createVideo();
    const { video: newVideo } = createVideo();
    const { result, rerender } = renderHook(props => usePlayWhileOnScreen(props), {
      initialProps: { video: oldVideo, isOnScreen: true },
    });
    firePlaying(oldVideo);

    rerender({ video: newVideo, isOnScreen: true });
    expect(result.current).toBe(false);

    firePlaying(oldVideo);
    expect(result.current).toBe(false);

    firePlaying(newVideo);
    expect(result.current).toBe(true);
  });

  it('tells false once the video is gone', () => {
    const { video } = createVideo();
    const { result, rerender } = renderHook(props => usePlayWhileOnScreen(props), {
      initialProps: { video, isOnScreen: true } as Parameters<typeof usePlayWhileOnScreen>[0],
    });
    firePlaying(video);

    rerender({ video: null, isOnScreen: true });

    expect(result.current).toBe(false);
  });

  it('keeps the video still and tells false when the browser refuses to play', async () => {
    const play = vi.fn().mockRejectedValue(new DOMException('Refused', 'NotAllowedError'));
    const { video } = createVideo({ play });

    const { result } = renderHook(() => usePlayWhileOnScreen({ video, isOnScreen: true }));
    await act(() => Promise.resolve());

    expect(play).toHaveBeenCalledTimes(1);
    expect(result.current).toBe(false);
  });

  it('pauses the video that is off the screen from the start', () => {
    const { video, play, pause } = createVideo();

    renderHook(() => usePlayWhileOnScreen({ video }));

    expect(play).not.toHaveBeenCalled();
    expect(pause).toHaveBeenCalledTimes(1);
  });

  it('stops listening to the video on unmount', () => {
    const { video } = createVideo();
    const removeEventListener = vi.spyOn(video, 'removeEventListener');
    const { unmount } = renderHook(() => usePlayWhileOnScreen({ video, isOnScreen: true }));

    unmount();

    expect(removeEventListener).toHaveBeenCalledWith('playing', expect.any(Function));
  });

  it.each([
    ['null', null],
    ['undefined', undefined],
  ])('plays nothing and tells false for a video that is %s', (_, video) => {
    const { result } = renderHook(() => usePlayWhileOnScreen({ video, isOnScreen: true }));

    expect(result.current).toBe(false);
  });

  it('plays nothing and tells false without parameters', () => {
    const { result } = renderHook(() => usePlayWhileOnScreen());

    expect(result.current).toBe(false);
  });
});

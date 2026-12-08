import { useEffect, useState } from 'react';

/** Parameters of {@link usePlayWhileOnScreen}. */
interface UsePlayWhileOnScreenParams {
  /** Video to play, such as one from a callback ref. Nothing plays without one. */
  video?: HTMLVideoElement | null;
  /** Whether the video shows on the screen: it plays while it does, and pauses otherwise. */
  isOnScreen?: boolean;
  /**
   * Whether the visitor paused the video with its button: it then stays paused, on the screen too,
   * until the visitor plays it again.
   */
  isPaused?: boolean;
}

/**
 * Plays a video while it shows on the screen and pauses it when it leaves, or while the visitor
 * paused it, and tells whether it has started playing, which its `playing` event reports. A
 * browser may refuse to play, as in a power saving mode: the video then stays where it is, and the
 * hook keeps returning `false`.
 *
 * @returns `true` once this very video has played, even paused since; `false` without a video,
 * until then, and again for a new video, until it plays.
 *
 * @example
 * const [video, setVideo] = useState<HTMLVideoElement | null>(null);
 * const hasStartedPlaying = usePlayWhileOnScreen({ video, isOnScreen });
 * return <Video ref={setVideo} $hasStartedPlaying={hasStartedPlaying} muted loop />;
 */
export function usePlayWhileOnScreen({
  video,
  isOnScreen = false,
  isPaused = false,
}: UsePlayWhileOnScreenParams = {}): boolean {
  const [playedVideo, setPlayedVideo] = useState<HTMLVideoElement | null>(null);

  useEffect(() => {
    if (!video) return undefined;

    const markPlayed = () => setPlayedVideo(video);
    video.addEventListener('playing', markPlayed);
    return () => video.removeEventListener('playing', markPlayed);
  }, [video]);

  const shouldPlay = isOnScreen && !isPaused;
  useEffect(() => {
    if (!video) return;

    if (shouldPlay) {
      video.play().catch(() => {});
    } else {
      video.pause();
    }
  }, [video, shouldPlay]);

  const isVideoPlayed = Boolean(video) && playedVideo === video;
  return isVideoPlayed;
}

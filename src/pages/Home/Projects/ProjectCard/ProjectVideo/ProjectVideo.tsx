import { useState } from 'react';

import { useMediaQuery } from '../../../../../hooks/useMediaQuery/index.ts';
import { REDUCED_MOTION_QUERY } from '../../../../../theme/constants.ts';
import { VIDEO_LOAD_DELAY_MS } from './constants.ts';
import { useHasBeenTrue } from './hooks/useHasBeenTrue/index.ts';
import { useHasStayedTrue } from './hooks/useHasStayedTrue/index.ts';
import { useIsOnScreen } from './hooks/useIsOnScreen/index.ts';
import { useIsPageLoaded } from './hooks/useIsPageLoaded/index.ts';
import { usePlayWhileOnScreen } from './hooks/usePlayWhileOnScreen/index.ts';
import PlayPauseButton from './PlayPauseButton/index.ts';
import { Frame, Video } from './ProjectVideo.styled.ts';
import { getVideoSources } from './utils.ts';

/** Props of {@link ProjectVideo}. */
interface ProjectVideoProps {
  /**
   * Files of the video, as the `videos` of `.data/projects.json` give them (see
   * `getVideoSources`), in the order the browser tries them. Nothing is drawn without a valid one.
   */
  files?: unknown;
  /** Name of the project, which ends the name of the button that pauses the video. */
  name?: string;
}

/**
 * Silent looping video of a project, over its screenshot, which stays under it as its poster: a
 * decoration, which screen readers skip as they skip the screenshot. It downloads nothing and
 * shows nothing until the first load of the page has ended and its card has stayed on the screen
 * for {@link VIDEO_LOAD_DELAY_MS}, so that a scroll that passes over the card downloads nothing; it
 * then plays while the card is on the screen, pauses when it leaves it, and shows once it plays.
 * Once it plays, a button in its corner pauses it, then plays it again (WCAG 2.2.2): a pause of
 * the visitor holds when the card leaves the screen and comes back, and the paused video keeps its
 * frame. Visitors who ask to reduce motion, and browsers without `IntersectionObserver`, keep the
 * screenshot alone, without a button. The build renders only an empty frame, so the page without
 * JavaScript keeps its screenshot too.
 *
 * @example
 * <ThumbnailBox>
 *   <Thumbnail src="/fanal-960.webp" alt="" />
 *   <ProjectVideo files={[{ url: '/fanal-960.mp4', type: 'video/mp4' }]} name="Fanal" />
 * </ThumbnailBox>
 */
const ProjectVideo = ({ files, name }: ProjectVideoProps) => {
  const [frame, setFrame] = useState<HTMLDivElement | null>(null);
  const [video, setVideo] = useState<HTMLVideoElement | null>(null);
  // A pause of the visitor holds until they play the video again, wherever the card goes
  const [isPausedByVisitor, setIsPausedByVisitor] = useState(false);

  const sources = getVideoSources(files);
  const hasSources = sources.length > 0;
  const isPageLoaded = useIsPageLoaded();
  const prefersReducedMotion = useMediaQuery({ query: REDUCED_MOTION_QUERY });
  const canPlay = hasSources && isPageLoaded && !prefersReducedMotion;
  const isOnScreen = useIsOnScreen({ element: canPlay ? frame : null });
  const hasStayedOnScreen = useHasStayedTrue({
    value: canPlay && isOnScreen,
    durationMs: VIDEO_LOAD_DELAY_MS,
  });
  // Once on the screen, the video stays, paused when the card leaves it, so it never loads twice
  const hasBeenOnScreen = useHasBeenTrue({ value: hasStayedOnScreen });
  const hasStartedPlaying = usePlayWhileOnScreen({
    video,
    isOnScreen,
    isPaused: isPausedByVisitor,
  });

  if (!hasSources) return null;

  const showsVideo = canPlay && hasBeenOnScreen;
  // The button comes with the moving video, never before, and stays while the visitor pauses it,
  // even for a new video, after reduced motion was turned on and off, which then waits for it
  const showsButton = showsVideo && (hasStartedPlaying || isPausedByVisitor);
  return (
    <>
      <Frame
        ref={setFrame}
        aria-hidden="true"
      >
        {showsVideo && (
          <Video
            ref={setVideo}
            $hasStartedPlaying={hasStartedPlaying}
            muted
            loop
            playsInline
            preload="none"
            tabIndex={-1}
          >
            {sources.map(({ url, type, media }) => (
              <source
                // getVideoSources keeps one file per format and media query
                key={`${type} ${media ?? ''}`}
                src={url}
                type={type}
                media={media}
              />
            ))}
          </Video>
        )}
      </Frame>
      {/* Out of the frame, which screen readers skip */}
      {showsButton && (
        <PlayPauseButton
          name={name}
          isPaused={isPausedByVisitor}
          onToggle={() => setIsPausedByVisitor(wasPaused => !wasPaused)}
        />
      )}
    </>
  );
};

export default ProjectVideo;

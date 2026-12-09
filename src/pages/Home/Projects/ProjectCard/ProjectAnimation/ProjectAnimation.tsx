import { type SyntheticEvent, useState } from 'react';

import { useMediaQuery } from '../../../../../hooks/useMediaQuery/index.ts';
import { REDUCED_MOTION_QUERY } from '../../../../../theme/constants.ts';
import { ANIMATION_LOAD_DELAY_MS } from './constants.ts';
import { useHasBeenTrue } from './hooks/useHasBeenTrue/index.ts';
import { useHasStayedTrue } from './hooks/useHasStayedTrue/index.ts';
import { useIsOnScreen } from './hooks/useIsOnScreen/index.ts';
import { useIsPageLoaded } from './hooks/useIsPageLoaded/index.ts';
import PlayPauseButton from './PlayPauseButton/index.ts';
import { Animation, Frame } from './ProjectAnimation.styled.ts';
import { getAnimationSources } from './utils.ts';

/** Props of {@link ProjectAnimation}. */
interface ProjectAnimationProps {
  /**
   * Files of the animation, as the `animations` of `.data/projects.json` give them (see
   * `getAnimationSources`), in the order the browser tries them. Nothing is drawn without a valid
   * file for every screen.
   */
  files?: unknown;
  /** Name of the project, which ends the name of the button that pauses the animation. */
  name?: string;
}

/**
 * Silent looping animation of a project, an animated AVIF image over its screenshot, which stays
 * under it: a decoration, which screen readers skip as they skip the screenshot. It downloads
 * nothing and shows nothing until the first load of the page has ended and its card has stayed on
 * the screen for {@link ANIMATION_LOAD_DELAY_MS}, so that a scroll that passes over the card
 * downloads nothing; it then shows once loaded, and the browser draws none of its frames while the
 * card is off the screen. A browser that cannot show it keeps the screenshot. Once it shows, a
 * button in its corner pauses it, then plays it again (WCAG 2.2.2): an image cannot stop on a
 * frame, so a pause hides it over the screenshot, and holds when the card leaves the screen and
 * comes back. Visitors who ask to reduce motion, and browsers without `IntersectionObserver`, keep
 * the screenshot alone, without a button. The build renders only an empty frame, so the page
 * without JavaScript keeps its screenshot too.
 *
 * @example
 * <ThumbnailBox>
 *   <Thumbnail src="/fanal-960.webp" alt="" />
 *   <ProjectAnimation files={[{ url: '/fanal-960.avif' }]} name="Fanal" />
 * </ThumbnailBox>
 */
const ProjectAnimation = ({ files, name }: ProjectAnimationProps) => {
  const [frame, setFrame] = useState<HTMLDivElement | null>(null);
  const [image, setImage] = useState<HTMLImageElement | null>(null);
  // The image whose file the browser has loaded, none after an error: a new image loads anew
  const [loadedImage, setLoadedImage] = useState<EventTarget | null>(null);
  // A pause of the visitor holds until they play the animation again, wherever the card goes
  const [isPausedByVisitor, setIsPausedByVisitor] = useState(false);

  const animation = getAnimationSources(files);
  const hasSources = animation !== undefined;
  const isPageLoaded = useIsPageLoaded();
  const prefersReducedMotion = useMediaQuery({ query: REDUCED_MOTION_QUERY });
  const canPlay = hasSources && isPageLoaded && !prefersReducedMotion;
  const isOnScreen = useIsOnScreen({ element: canPlay ? frame : null });
  const hasStayedOnScreen = useHasStayedTrue({
    value: canPlay && isOnScreen,
    durationMs: ANIMATION_LOAD_DELAY_MS,
  });
  // Once on the screen, the image stays, so it never loads twice
  const hasBeenOnScreen = useHasBeenTrue({ value: hasStayedOnScreen });

  if (!animation) return null;

  const showsAnimation = canPlay && hasBeenOnScreen;
  const hasLoaded = image !== null && loadedImage === image;
  // The button comes with the moving image, never before, and stays while the visitor pauses it,
  // even for a new image, after reduced motion was turned on and off, which then waits for it
  const showsButton = showsAnimation && (hasLoaded || isPausedByVisitor);
  const handleLoad = ({ currentTarget }: SyntheticEvent<HTMLImageElement>) =>
    setLoadedImage(currentTarget);
  return (
    <>
      <Frame
        ref={setFrame}
        aria-hidden="true"
      >
        {showsAnimation && (
          <picture>
            {animation.sources.map(({ url, media }) => (
              <source
                // getAnimationSources keeps one file per media query
                key={media}
                srcSet={url}
                media={media}
              />
            ))}
            <Animation
              ref={setImage}
              $isShown={hasLoaded && !isPausedByVisitor}
              src={animation.src}
              alt=""
              decoding="async"
              onLoad={handleLoad}
              onError={() => setLoadedImage(null)}
            />
          </picture>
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

export default ProjectAnimation;

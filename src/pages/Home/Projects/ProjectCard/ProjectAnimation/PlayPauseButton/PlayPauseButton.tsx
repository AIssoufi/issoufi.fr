import { useTranslation } from 'react-i18next';

import VisuallyHidden from '../../../../../../components/VisuallyHidden/index.ts';
import { isNonBlankString } from '../../../../../../utils/strings.ts';
import { Button } from './PlayPauseButton.styled.ts';

/** Props of {@link PlayPauseButton}. */
interface PlayPauseButtonProps {
  /** Name of the project, which ends the name of the button, such as "Fanal". */
  name?: string;
  /**
   * Whether the visitor paused the animation: the button then shows a play icon and plays it
   * again.
   * @default false
   */
  isPaused?: boolean;
  /** Called on a click, or on Enter or Space, to pause the animation or to play it again. */
  onToggle?: () => void;
}

/**
 * Round button over the looping animation of a project, which pauses it, then plays it again: a
 * pause icon while it plays, a play icon once paused. Its name says what it does and to which
 * project, such as "Mettre en pause l’animation de Fanal", since the icon says nothing to screen
 * readers. The name says animation, not video: a screen reader would expect a video player, its
 * controls and its sound.
 *
 * @example
 * <PlayPauseButton name="Fanal" isPaused={isPaused} onToggle={() => setIsPaused(!isPaused)} />
 */
const PlayPauseButton = ({ name, isPaused = false, onToggle }: PlayPauseButtonProps) => {
  const { t } = useTranslation();
  const action = isPaused ? 'play' : 'pause';
  const label = isNonBlankString(name)
    ? t(`projects.animation.${action}`, { name })
    : t(`projects.animation.${action}Unnamed`);

  return (
    <Button
      type="button"
      onClick={() => onToggle?.()}
    >
      <svg
        viewBox="0 0 24 24"
        aria-hidden="true"
      >
        {isPaused ? (
          <path d="M8 5.14v13.72a1 1 0 0 0 1.52.85l10.6-6.86a1 1 0 0 0 0-1.7L9.52 4.29A1 1 0 0 0 8 5.14z" />
        ) : (
          <>
            <rect
              x="6"
              y="4"
              width="4"
              height="16"
              rx="1"
            />
            <rect
              x="14"
              y="4"
              width="4"
              height="16"
              rx="1"
            />
          </>
        )}
      </svg>
      <VisuallyHidden>{label}</VisuallyHidden>
    </Button>
  );
};

export default PlayPauseButton;

import { useState } from 'react';

/** Parameters of {@link useHasBeenTrue}. */
interface UseHasBeenTrueParams {
  /** Condition to follow, such as whether an element is on the screen. Only `true` counts. */
  value?: boolean;
}

/**
 * Tells whether a condition has been true at least once since the component mounted, and stays
 * `true` afterwards, so that what it started, such as an animation that showed on the screen,
 * stays when the condition ends. It holds from the render where the condition first holds, with no
 * render in between.
 *
 * @returns `false` until the value is `true`, then `true`, whatever it becomes.
 *
 * @example
 * const hasBeenOnScreen = useHasBeenTrue({ value: isOnScreen });
 * return hasBeenOnScreen && <img src="/fanal-960.avif" alt="" />;
 */
export function useHasBeenTrue({ value }: UseHasBeenTrueParams = {}): boolean {
  const [hasBeenTrue, setHasBeenTrue] = useState(false);

  // Stores it during the render, as React allows for a state that follows a value, so the value
  // holds in this very render
  const isFirstTimeTrue = value === true && !hasBeenTrue;
  if (isFirstTimeTrue) setHasBeenTrue(true);

  return hasBeenTrue || isFirstTimeTrue;
}

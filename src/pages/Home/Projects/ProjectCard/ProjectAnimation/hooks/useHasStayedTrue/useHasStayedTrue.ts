import { useEffect, useState } from 'react';

/** Parameters of {@link useHasStayedTrue}. */
interface UseHasStayedTrueParams {
  /** Condition to follow, such as whether an element is on the screen. Only `true` counts. */
  value?: boolean;
  /**
   * How long the value must stay `true`, in milliseconds. A value that is not a finite number of 0
   * or more counts as 0: the hook then waits for the next turn of the event loop only.
   */
  durationMs?: number;
}

/**
 * Tells whether a condition has stayed true for a while, without a break, such as a card that
 * stays on the screen rather than passing by during a scroll. It turns `false` again as soon as
 * the condition ends, and waits the whole duration again when it holds anew.
 *
 * @returns `true` once the value has been `true` for the whole duration, `false` otherwise.
 *
 * @example
 * const hasStayedOnScreen = useHasStayedTrue({ value: isOnScreen, durationMs: 750 });
 */
export function useHasStayedTrue({ value, durationMs }: UseHasStayedTrueParams = {}): boolean {
  const [hasStayedTrue, setHasStayedTrue] = useState(false);
  const isTrue = value === true;
  const isValidDuration = Number.isFinite(durationMs) && Number(durationMs) >= 0;
  const delayMs = isValidDuration ? Number(durationMs) : 0;

  // Forgets it during the render, as React allows for a state that follows a value, so that the
  // next stretch of the value waits the whole duration again
  const hasEnded = !isTrue && hasStayedTrue;
  if (hasEnded) setHasStayedTrue(false);

  useEffect(() => {
    if (!isTrue) return undefined;
    const timer = setTimeout(() => setHasStayedTrue(true), delayMs);
    return () => clearTimeout(timer);
  }, [isTrue, delayMs]);

  return isTrue && hasStayedTrue;
}

import { MAX_TIMER_DELAY_MS } from './constants.ts';

/**
 * Tells whether the browser lets the page write a text to the clipboard: the Clipboard API, which
 * only a secure context (HTTPS or localhost) offers, with its `writeText` method. The copy button
 * of the contact section shows only then, since a button that cannot copy would mislead.
 *
 * @returns `false` during the build, which has no `navigator`, and in a browser without the API.
 *
 * @example
 * if (canWriteToClipboard()) await navigator.clipboard.writeText('contact@issoufi.fr');
 */
export const canWriteToClipboard = (): boolean =>
  typeof navigator !== 'undefined' && typeof navigator.clipboard?.writeText === 'function';

/** Parameters of {@link toTimerDuration}. */
interface ToTimerDurationParams {
  /** The duration asked for, in milliseconds, as a caller gives it. */
  durationMs: unknown;
  /**
   * The duration used when the first one is not a number from 0 to {@link MAX_TIMER_DELAY_MS}, in
   * milliseconds.
   */
  fallbackMs: number;
}

/**
 * Keeps a duration that a timer can wait, in milliseconds, or falls back on a default one, so that
 * a wrong value never leaves a state on screen for ever, or ends it at once.
 *
 * @returns The duration to wait.
 *
 * @example
 * toTimerDuration({ durationMs: Number.NaN, fallbackMs: 1600 }); // 1600
 */
export const toTimerDuration = ({ durationMs, fallbackMs }: ToTimerDurationParams): number => {
  const isWaitableDuration =
    typeof durationMs === 'number' && durationMs >= 0 && durationMs <= MAX_TIMER_DELAY_MS;
  return isWaitableDuration ? durationMs : fallbackMs;
};

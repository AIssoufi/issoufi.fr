/**
 * Time, in milliseconds, that the copy button of the contact section says the address was copied,
 * in the accent color, before it reads "Copy" again in its usual colors: 1.6 s, as the brief of the
 * redesign asks.
 */
export const COPIED_FEEDBACK_MS = 1600;

/**
 * Longest delay that a timer waits, in milliseconds, about 24.8 days: the largest signed 32-bit
 * integer. Browsers fire a timer with a longer delay at once.
 */
export const MAX_TIMER_DELAY_MS = 2_147_483_647;

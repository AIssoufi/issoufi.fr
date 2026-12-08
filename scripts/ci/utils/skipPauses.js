// Preloaded with `node --import` by the specs that run a script of the CI whose pauses between
// two requests to the API would take minutes, such as check-develop-ci.spec.js: every timer of at
// least SKIPPED_PAUSE_MIN_MS fires at once, and writes `pause <delay in ms>` on a line of the
// standard error, so that the spec can count the pauses. A shorter timer, such as those of fetch,
// keeps its delay.

/**
 * Shortest delay of a timer taken for a pause between two requests, in milliseconds: the pauses of
 * the scripts of the CI last 5 seconds at least (MAIN_CI_RUN_LOOKUP_DELAY_MS).
 */
const SKIPPED_PAUSE_MIN_MS = 5000;

const { setTimeout: delayedSetTimeout } = globalThis;

globalThis.setTimeout = (callback, delay, ...args) => {
  const isPause = delay >= SKIPPED_PAUSE_MIN_MS;
  if (!isPause) return delayedSetTimeout(callback, delay, ...args);

  process.stderr.write(`pause ${delay}\n`);
  return delayedSetTimeout(callback, 0, ...args);
};

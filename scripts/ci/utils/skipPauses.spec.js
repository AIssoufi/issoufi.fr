import { execFile } from 'node:child_process';
import { resolve } from 'node:path';
import { promisify } from 'node:util';
import { UNCOLORED_ENV } from '../../testUtils.js';

// Runs a code in a Node.js process that preloads skipPauses.js, as the specs of the scripts do

const SKIP_PAUSES_PATH = resolve('scripts/ci/utils/skipPauses.js');

/** Longest time a pause may take once skipped, in milliseconds, far below the pause itself. */
const SKIPPED_PAUSE_MAX_MS = 2000;

/** Delay of a timer too short to be taken for a pause, in milliseconds. */
const SHORT_TIMER_DELAY_MS = 100;

/**
 * Shortest time measured for the short timer, in milliseconds. Node.js rounds the time of its
 * timers to the millisecond, so one may fire slightly early, while a skipped one fires almost at
 * once.
 */
const SHORT_TIMER_MIN_MS = 90;

const runFile = promisify(execFile);

/** Runs the given code with skipPauses.js preloaded, and returns its outputs and its duration. */
const runWithSkippedPauses = async code => {
  const start = Date.now();
  const { stdout, stderr } = await runFile(
    process.execPath,
    ['--import', SKIP_PAUSES_PATH, '--eval', code],
    { env: UNCOLORED_ENV, encoding: 'utf8' },
  );
  return { stdout, stderr, durationMs: Date.now() - start };
};

describe('skipPauses.js', () => {
  it('fires a pause at once, and writes its delay on the standard error', async () => {
    const { stdout, stderr, durationMs } = await runWithSkippedPauses(
      "setTimeout(() => console.log('done'), 1_800_000);",
    );

    expect(stdout).toBe('done\n');
    expect(stderr).toBe('pause 1800000\n');
    expect(durationMs).toBeLessThan(SKIPPED_PAUSE_MAX_MS);
  });

  it('takes a timer of 5 seconds for a pause, and not one of a millisecond less', async () => {
    const { stderr } = await runWithSkippedPauses(
      'setTimeout(() => {}, 5000); setTimeout(() => {}, 4999).unref();',
    );

    expect(stderr).toBe('pause 5000\n');
  });

  it('keeps the delay of a shorter timer', async () => {
    const { stdout, stderr } = await runWithSkippedPauses(
      'const start = performance.now();' +
        `setTimeout(() => console.log(String(performance.now() - start)), ${SHORT_TIMER_DELAY_MS});`,
    );

    expect(Number(stdout)).toBeGreaterThanOrEqual(SHORT_TIMER_MIN_MS);
    expect(stderr).toBe('');
  });

  it.each(['', ', undefined', ', Number.NaN', ', -1'])(
    'runs a timer of no valid delay%s as Node.js does, without a pause',
    async delay => {
      const { stdout, stderr } = await runWithSkippedPauses(
        `setTimeout(() => console.log('done')${delay});`,
      );

      expect(stdout).toBe('done\n');
      // Node.js warns about NaN and a negative delay on the standard error, as it does without it
      expect(stderr).not.toMatch(/^pause /m);
    },
  );

  it('gives the arguments to the callback of a pause, and a timer that can be cleared', async () => {
    const { stdout, stderr } = await runWithSkippedPauses(
      'setTimeout((a, b) => console.log(a + b), 30_000, 1, 2);' +
        "clearTimeout(setTimeout(() => console.log('cleared'), 30_000));",
    );

    expect(stdout).toBe('3\n');
    expect(stderr).toBe('pause 30000\npause 30000\n');
  });
});

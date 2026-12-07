import { stubClipboard } from '../../../../clipboardTestUtils.ts';
import { MAX_TIMER_DELAY_MS } from './constants.ts';
import { canWriteToClipboard, toTimerDuration } from './utils.ts';

describe('canWriteToClipboard', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    stubClipboard();
  });

  it('is true when the clipboard can write a text', () => {
    stubClipboard({ writeText: vi.fn() });

    expect(canWriteToClipboard()).toBe(true);
  });

  it('is false without a clipboard, as on a page served over plain HTTP', () => {
    stubClipboard();

    expect(canWriteToClipboard()).toBe(false);
  });

  it.each([
    ['null', null],
    ['an empty object', {}],
    ['a writeText that is not a function', { writeText: 'contact@issoufi.fr' }],
  ])('is false with a clipboard that is %s', (_label, clipboard) => {
    stubClipboard(clipboard);

    expect(canWriteToClipboard()).toBe(false);
  });

  it('is false without a navigator, as during the build', () => {
    vi.stubGlobal('navigator', undefined);

    expect(canWriteToClipboard()).toBe(false);
  });
});

describe('toTimerDuration', () => {
  it.each([
    [1600, 1600],
    [0, 0],
    [0.5, 0.5],
    [MAX_TIMER_DELAY_MS, MAX_TIMER_DELAY_MS],
  ])('keeps %s ms', (durationMs, expected) => {
    expect(toTimerDuration({ durationMs, fallbackMs: 1000 })).toBe(expected);
  });

  it.each([
    ['a negative number', -1],
    ['NaN', Number.NaN],
    ['Infinity', Number.POSITIVE_INFINITY],
    ['a delay that a timer cannot wait', MAX_TIMER_DELAY_MS + 1],
    ['a string', '1600'],
    ['null', null],
    ['undefined', undefined],
  ])('falls back on the default for %s', (_label, durationMs) => {
    expect(toTimerDuration({ durationMs, fallbackMs: 1000 })).toBe(1000);
  });
});

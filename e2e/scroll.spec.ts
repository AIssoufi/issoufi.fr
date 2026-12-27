import { getPageScrollY, getSettledPageScrollY } from './scroll.ts';

/** Fakes a page scrolled by `scrollY` pixels. */
const fakePage = (scrollY: number) => {
  vi.spyOn(window, 'scrollY', 'get').mockReturnValue(scrollY);
};

describe('getPageScrollY', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it.each([0, 300, 2764.5])('reads a scroll position of %d px', scrollY => {
    fakePage(scrollY);

    expect(getPageScrollY()).toBe(scrollY);
  });
});

describe('getSettledPageScrollY', () => {
  /** Frames without a move that these tests ask for. */
  const STILL_FRAMES = 3;

  /** Fakes a page that takes each scroll position in turn, one per read, then keeps the last. */
  const fakeMovingPage = (scrollPositions: number[]) => {
    const remaining = [...scrollPositions];
    return vi
      .spyOn(window, 'scrollY', 'get')
      .mockImplementation(() =>
        remaining.length > 1 ? (remaining.shift() ?? 0) : (remaining[0] ?? 0),
      );
  };

  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it.each([
    ['a still page', [0], 0],
    ['a page that starts to scroll late', [0, 0, 0, 2, 9, 22], 22],
    ['a page that comes back to its top', [96, 40, 0], 0],
  ])('gives the last position of %s', async (_case, scrollPositions, expected) => {
    fakeMovingPage(scrollPositions);

    const settled = getSettledPageScrollY(STILL_FRAMES);
    await vi.runAllTimersAsync();

    await expect(settled).resolves.toBe(expected);
  });
});

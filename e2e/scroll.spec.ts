import { getPageScrollY } from './scroll.ts';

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

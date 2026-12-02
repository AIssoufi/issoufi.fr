import {
  SECTION_TOGGLE_BUTTON_NAME,
  SHOW_ALL_BUTTON_NAME,
  SHOW_LESS_BUTTON_NAME,
} from './constants.ts';
import { isSelectorTakenOverByReact } from './loading.ts';
import { foldFirstProjectSection, showAllProjects } from './projects.ts';

/** Parameters of {@link fakePage}. */
interface FakePageParams {
  /** Number of "Show all" buttons that the page shows, one per section that the test folded. */
  showAllCount: number;
  /** Error that waiting for the first section button rejects with, as when the page shows none. */
  waitError?: Error;
}

/**
 * Fakes a Projects page whose section buttons read "Show all" in a folded section, and "Show less"
 * once clicked, and records the calls made to it in their order.
 */
const fakePage = ({ showAllCount, waitError }: FakePageParams) => {
  let shownShowAllCount = showAllCount;
  const calls: string[] = [];
  const firstToggle = {
    waitFor: vi.fn(async () => {
      calls.push('waitFor');
      if (waitError) throw waitError;
    }),
  };
  const firstShowAll = {
    click: vi.fn(async () => {
      calls.push('click');
      shownShowAllCount -= 1;
    }),
  };
  const toggles = { first: () => firstToggle };
  const showAllButtons = { first: () => firstShowAll, count: async () => shownShowAllCount };
  const getByRole = vi.fn((_role: string, { name }: { name: RegExp }) =>
    name === SECTION_TOGGLE_BUTTON_NAME ? toggles : showAllButtons,
  );
  return { page: { getByRole } as never, getByRole, firstShowAll, calls };
};

describe('showAllProjects', () => {
  it('waits for the section buttons, then clicks nothing when every section shows its cards', async () => {
    const { page, getByRole, firstShowAll, calls } = fakePage({ showAllCount: 0 });

    await showAllProjects(page);

    expect(getByRole).toHaveBeenNthCalledWith(1, 'button', { name: SECTION_TOGGLE_BUTTON_NAME });
    expect(calls).toEqual(['waitFor']);
    expect(firstShowAll.click).not.toHaveBeenCalled();
  });

  it('clicks the first "Show all" left until none is, once the section buttons show', async () => {
    const { page, getByRole, calls } = fakePage({ showAllCount: 2 });

    await showAllProjects(page);

    expect(getByRole).toHaveBeenCalledWith('button', { name: SHOW_ALL_BUTTON_NAME });
    expect(calls).toEqual(['waitFor', 'click', 'click']);
  });

  it('rejects without clicking when the page shows no section button in time', async () => {
    const waitError = new Error('Timeout: waiting for the section buttons to be visible');
    const { page, firstShowAll } = fakePage({ showAllCount: 2, waitError });

    await expect(showAllProjects(page)).rejects.toBe(waitError);
    expect(firstShowAll.click).not.toHaveBeenCalled();
  });
});

/** Parameters of {@link fakeFoldingPage}. */
interface FakeFoldingPageParams {
  /** Error that waiting for React to take over the page rejects with, as when it never does. */
  takeoverError?: Error;
}

/**
 * Fakes a Projects page with every section open, whose `waitForFunction` waits for React to take
 * it over, and records the calls made to it in their order.
 */
const fakeFoldingPage = ({ takeoverError }: FakeFoldingPageParams = {}) => {
  const calls: string[] = [];
  const waitForFunction = vi.fn(async () => {
    calls.push('waitForFunction');
    if (takeoverError) throw takeoverError;
  });
  const firstShowLess = {
    click: vi.fn(async () => {
      calls.push('click');
    }),
  };
  const getByRole = vi.fn(() => ({ first: () => firstShowLess }));
  return {
    page: { getByRole, waitForFunction } as never,
    getByRole,
    waitForFunction,
    firstShowLess,
    calls,
  };
};

describe('foldFirstProjectSection', () => {
  it('waits for React to take over the page before it clicks', async () => {
    const { page, calls } = fakeFoldingPage();

    await foldFirstProjectSection(page);

    expect(calls).toEqual(['waitForFunction', 'click']);
  });

  it('waits with the check of the page that React takes over', async () => {
    const { page, waitForFunction } = fakeFoldingPage();

    await foldFirstProjectSection(page);

    expect(waitForFunction).toHaveBeenCalledWith(isSelectorTakenOverByReact, expect.any(Object));
  });

  it('clicks the first "Show less" button', async () => {
    const { page, getByRole, firstShowLess } = fakeFoldingPage();

    await foldFirstProjectSection(page);

    expect(getByRole).toHaveBeenCalledExactlyOnceWith('button', { name: SHOW_LESS_BUTTON_NAME });
    expect(firstShowLess.click).toHaveBeenCalledOnce();
  });

  it('rejects without clicking when React does not take over the page in time', async () => {
    const takeoverError = new Error('Timeout: waiting for the function to return true');
    const { page, firstShowLess } = fakeFoldingPage({ takeoverError });

    await expect(foldFirstProjectSection(page)).rejects.toBe(takeoverError);
    expect(firstShowLess.click).not.toHaveBeenCalled();
  });
});

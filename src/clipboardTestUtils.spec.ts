import { stubClipboard } from './clipboardTestUtils.ts';

describe('stubClipboard', () => {
  afterEach(() => {
    stubClipboard();
  });

  it('gives the navigator the clipboard of the test', () => {
    const clipboard = { writeText: vi.fn() };

    stubClipboard(clipboard);

    expect(navigator.clipboard).toBe(clipboard);
  });

  it('takes the clipboard away when called with nothing', () => {
    stubClipboard({ writeText: vi.fn() });

    stubClipboard();

    expect(navigator.clipboard).toBeUndefined();
  });

  it('replaces the clipboard of an earlier call', () => {
    const clipboard = { writeText: vi.fn() };
    stubClipboard({ writeText: vi.fn() });

    stubClipboard(clipboard);

    expect(navigator.clipboard).toBe(clipboard);
  });
});

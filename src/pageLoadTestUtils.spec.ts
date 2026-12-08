import { setReadyState } from './pageLoadTestUtils.ts';

describe('setReadyState', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it.each(['loading', 'interactive', 'complete'] as const)(
    'makes the document read %s',
    readyState => {
      setReadyState(readyState);

      expect(document.readyState).toBe(readyState);
    },
  );

  it('gives the document its own state back once the mocks are restored', () => {
    setReadyState('loading');

    vi.restoreAllMocks();

    expect(document.readyState).toBe('complete');
  });
});

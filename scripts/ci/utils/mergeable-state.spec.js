import {
  fetchPullRequestState,
  isMergeableState,
  readPullRequestState,
  waitForMergeable,
} from './mergeable-state.mjs';
import { BRANCH, OTHER_SHA, REPOSITORY, SHA, stubGitHub, stubGitHubEnv } from './testUtils.js';

const REPOSITORY_API_URL = `https://api.github.com/repos/${REPOSITORY}`;

/** A pull request of the REST API answer, by default mergeable. */
const apiPullRequest = ({ sha = SHA, mergeableState = 'clean' } = {}) => ({
  number: 162,
  head: { ref: BRANCH, sha },
  mergeable_state: mergeableState,
});

describe('readPullRequestState', () => {
  it('reads the head commit and the mergeable state', () => {
    expect(readPullRequestState(apiPullRequest({ mergeableState: 'blocked' }))).toEqual({
      sha: SHA,
      mergeableState: 'blocked',
    });
  });

  it.each([
    undefined,
    null,
    'pull request',
    {},
    { head: null, mergeable_state: 'clean' },
    { head: { sha: '58ff9ea' }, mergeable_state: 'clean' },
    { head: { sha: SHA } },
    { head: { sha: SHA }, mergeable_state: '' },
    { head: { sha: SHA }, mergeable_state: null },
  ])('returns undefined for %o', value => {
    expect(readPullRequestState(value)).toBeUndefined();
  });
});

describe('isMergeableState', () => {
  it.each(['clean', 'unstable', 'has_hooks'])('lets a %s pull request merge', state => {
    expect(isMergeableState(state)).toBe(true);
  });

  it.each(['blocked', 'behind', 'dirty', 'draft', 'unknown', 'CLEAN', '', undefined, null, 1])(
    'stops a pull request whose state is %o',
    state => {
      expect(isMergeableState(state)).toBe(false);
    },
  );
});

describe('the API calls on pull requests', () => {
  /** Answers the reads of the pull request #162 in turn, then repeats the last answer. */
  const stubPullRequest = (...answers) => stubGitHub({ 'GET /pulls/162': answers });

  beforeEach(() => {
    stubGitHubEnv();
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
  });

  describe('fetchPullRequestState', () => {
    it('reads whether a pull request can merge', async () => {
      const requests = stubPullRequest({ body: apiPullRequest({ mergeableState: 'unknown' }) });
      await expect(fetchPullRequestState({ number: 162 })).resolves.toEqual({
        sha: SHA,
        mergeableState: 'unknown',
      });
      expect(requests[0].url).toBe(`${REPOSITORY_API_URL}/pulls/162`);
    });

    it.each([undefined, 0, 1.5, '162'])(
      'throws without asking the API for the pull request %o',
      async number => {
        const requests = stubPullRequest({ body: apiPullRequest() });
        await expect(fetchPullRequestState({ number })).rejects.toThrow('Invalid pull request');
        expect(requests).toEqual([]);
      },
    );
  });

  describe('waitForMergeable', () => {
    it('reads the pull request until it can merge', async () => {
      const requests = stubPullRequest(
        { body: apiPullRequest({ mergeableState: 'unknown' }) },
        { body: apiPullRequest({ mergeableState: 'blocked' }) },
        { body: apiPullRequest({ mergeableState: 'clean' }) },
      );
      await expect(waitForMergeable({ number: 162, sha: SHA, delayMs: 0 })).resolves.toEqual({
        sha: SHA,
        mergeableState: 'clean',
      });
      expect(requests).toHaveLength(3);
    });

    it('gives the state as last read when it never can merge', async () => {
      const requests = stubPullRequest({ body: apiPullRequest({ mergeableState: 'blocked' }) });
      await expect(
        waitForMergeable({ number: 162, sha: SHA, attempts: 3, delayMs: 0 }),
      ).resolves.toEqual({ sha: SHA, mergeableState: 'blocked' });
      expect(requests).toHaveLength(3);
    });

    it('stops at once when the head moved from the tested commit', async () => {
      const requests = stubPullRequest({
        body: apiPullRequest({ sha: OTHER_SHA, mergeableState: 'blocked' }),
      });
      await expect(waitForMergeable({ number: 162, sha: SHA, delayMs: 0 })).resolves.toEqual({
        sha: OTHER_SHA,
        mergeableState: 'blocked',
      });
      expect(requests).toHaveLength(1);
    });

    it('waits between two reads', async () => {
      vi.useFakeTimers();
      const requests = stubPullRequest(
        { body: apiPullRequest({ mergeableState: 'blocked' }) },
        { body: apiPullRequest() },
      );
      const promise = waitForMergeable({ number: 162, sha: SHA });
      await vi.advanceTimersByTimeAsync(9_999);
      expect(requests).toHaveLength(1);
      await vi.advanceTimersByTimeAsync(1);
      await expect(promise).resolves.toEqual({ sha: SHA, mergeableState: 'clean' });
    });

    it('tries a failed read again', async () => {
      stubPullRequest({ status: 502, body: {} }, { body: apiPullRequest() });
      await expect(waitForMergeable({ number: 162, sha: SHA, delayMs: 0 })).resolves.toEqual({
        sha: SHA,
        mergeableState: 'clean',
      });
    });

    it('resolves to undefined when the pull request can never be read, or for no attempt', async () => {
      const requests = stubPullRequest({ body: {} });
      await expect(
        waitForMergeable({ number: 162, sha: SHA, attempts: 2, delayMs: 0 }),
      ).resolves.toBeUndefined();
      await expect(
        waitForMergeable({ number: 162, sha: SHA, attempts: 0, delayMs: 0 }),
      ).resolves.toBeUndefined();
      expect(requests).toHaveLength(2);
    });

    it('throws the error of the last read when every read failed', async () => {
      stubPullRequest({ status: 500, body: {} });
      await expect(
        waitForMergeable({ number: 162, sha: SHA, attempts: 2, delayMs: 0 }),
      ).rejects.toThrow('The GitHub API answered 500');
    });

    it.each([undefined, 0, '162'])(
      'throws at once without asking the API for the pull request %o',
      async number => {
        const requests = stubPullRequest({ body: apiPullRequest() });
        await expect(waitForMergeable({ number, sha: SHA, delayMs: 0 })).rejects.toThrow(
          'Invalid pull request',
        );
        expect(requests).toEqual([]);
      },
    );
  });
});

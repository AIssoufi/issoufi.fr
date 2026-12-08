import { MAX_REDIRECT_HOPS } from '../constants/http.mjs';
import { getErrorMessage } from './errors.mjs';
import { checkRedirect } from './redirect-requests.mjs';

const URL_HTTP = 'http://issoufi.fr/';
const URL_WWW = 'https://www.issoufi.fr/';
const URL_HTTP_WWW = 'http://www.issoufi.fr/';
const EXPECTED_URL = 'https://issoufi.fr/';
const INVALID_ADDRESSES_PROBLEM =
  'A redirect check without a valid address and expected address cannot be compared';
const TWO_HOPS_PROBLEM =
  `${URL_HTTP_WWW}: reaches ${EXPECTED_URL} in 2 redirects instead of 1, ` + `through "${URL_WWW}"`;
const WRONG_FIRST_HOP_PROBLEM =
  `${URL_HTTP_WWW}: redirects to "${URL_WWW}" ` + `instead of ${EXPECTED_URL}`;

describe('checkRedirect', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  /**
   * Replaces fetch with a stub that answers each address with its own answer, and with a 200 an
   * address missing from the answers.
   * @param {Record<string, { status?: number, location?: string } | Error>} answers - Answer of
   * each address, or the error its request fails with.
   */
  const stubFetchByUrl = answers => {
    const fetch = vi.fn(async url => {
      const answer = answers[url] ?? { status: 200 };
      if (answer instanceof Error) throw answer;
      const { status = 301, location } = answer;
      const headers = location === undefined ? {} : { Location: location };
      return new Response(status === 200 ? 'Page' : null, { status, headers });
    });
    vi.stubGlobal('fetch', fetch);
    return fetch;
  };

  it('reports the expected address reached in two hops, without requesting it', async () => {
    const fetch = stubFetchByUrl({
      [URL_HTTP_WWW]: { location: URL_WWW },
      [URL_WWW]: { location: EXPECTED_URL },
    });
    await expect(checkRedirect({ url: URL_HTTP_WWW, expectedUrl: EXPECTED_URL })).resolves.toEqual([
      TWO_HOPS_PROBLEM,
    ]);
    expect(fetch.mock.calls).toEqual([
      [URL_HTTP_WWW, { redirect: 'manual' }],
      [URL_WWW, { redirect: 'manual' }],
    ]);
  });

  it('follows a relative location from the address that sends it', async () => {
    stubFetchByUrl({
      [URL_HTTP_WWW]: { status: 302, location: URL_WWW },
      [URL_WWW]: { status: 307, location: 'en/' },
      'https://www.issoufi.fr/en/': { location: EXPECTED_URL },
    });
    await expect(checkRedirect({ url: URL_HTTP_WWW, expectedUrl: EXPECTED_URL })).resolves.toEqual([
      `${URL_HTTP_WWW}: reaches ${EXPECTED_URL} in 3 redirects instead of 1, through ` +
        `"${URL_WWW}", "https://www.issoufi.fr/en/"`,
    ]);
  });

  it('reports the first redirect of a chain that ends elsewhere', async () => {
    const fetch = stubFetchByUrl({ [URL_HTTP_WWW]: { location: URL_WWW } });
    await expect(checkRedirect({ url: URL_HTTP_WWW, expectedUrl: EXPECTED_URL })).resolves.toEqual([
      WRONG_FIRST_HOP_PROBLEM,
    ]);
    expect(fetch).toHaveBeenCalledTimes(2);
  });

  it(`stops a redirect loop after ${MAX_REDIRECT_HOPS} requests`, async () => {
    const fetch = stubFetchByUrl({
      [URL_HTTP_WWW]: { location: URL_WWW },
      [URL_WWW]: { location: URL_HTTP_WWW },
    });
    await expect(checkRedirect({ url: URL_HTTP_WWW, expectedUrl: EXPECTED_URL })).resolves.toEqual([
      WRONG_FIRST_HOP_PROBLEM,
    ]);
    expect(fetch).toHaveBeenCalledTimes(MAX_REDIRECT_HOPS);
  });

  it.each([
    [MAX_REDIRECT_HOPS, `reaches ${EXPECTED_URL} in ${MAX_REDIRECT_HOPS} redirects instead of 1`],
    [MAX_REDIRECT_HOPS + 1, `redirects to "${URL_WWW}1" instead of ${EXPECTED_URL}`],
  ])('follows a chain of %s redirects up to the limit', async (redirectCount, problem) => {
    const chainUrls = Array.from({ length: redirectCount }, (_, index) => `${URL_WWW}${index}`);
    const fetch = stubFetchByUrl(
      Object.fromEntries(
        chainUrls.map((url, index) => [url, { location: chainUrls[index + 1] ?? EXPECTED_URL }]),
      ),
    );
    const [result] = await checkRedirect({ url: chainUrls[0], expectedUrl: EXPECTED_URL });
    expect(result).toMatch(`${URL_WWW}0: ${problem}`);
    expect(fetch).toHaveBeenCalledTimes(MAX_REDIRECT_HOPS);
  });

  it('reports the first redirect when a later request fails', async () => {
    stubFetchByUrl({
      [URL_HTTP_WWW]: { location: URL_WWW },
      [URL_WWW]: new TypeError('fetch failed'),
    });
    await expect(checkRedirect({ url: URL_HTTP_WWW, expectedUrl: EXPECTED_URL })).resolves.toEqual([
      WRONG_FIRST_HOP_PROBLEM,
    ]);
  });

  it('does not follow an answer that does not redirect', async () => {
    const fetch = stubFetchByUrl({ [URL_WWW]: { status: 200 } });
    await expect(checkRedirect({ url: URL_WWW, expectedUrl: EXPECTED_URL })).resolves.toEqual([
      `${URL_WWW}: status 200 instead of a redirect to ${EXPECTED_URL}`,
    ]);
    expect(fetch).toHaveBeenCalledTimes(1);
  });

  /**
   * Replaces fetch with a stub that answers every request with the given answer.
   * @param {{ status?: number, location?: string, body?: string }} answer
   */
  const stubFetch = ({ status = 301, location, body = 'Moved' } = {}) => {
    const headers = location === undefined ? {} : { Location: location };
    const fetch = vi.fn(async () => new Response(body, { status, headers }));
    vi.stubGlobal('fetch', fetch);
    return fetch;
  };

  it('requests the address without following its redirect', async () => {
    const fetch = stubFetch({ location: EXPECTED_URL });
    await expect(checkRedirect({ url: URL_HTTP, expectedUrl: EXPECTED_URL })).resolves.toEqual([]);
    expect(fetch).toHaveBeenCalledWith(URL_HTTP, { redirect: 'manual' });
  });

  it('reports a redirect elsewhere', async () => {
    const fetch = stubFetchByUrl({ [URL_WWW]: { status: 302, location: 'https://example.com/' } });
    await expect(checkRedirect({ url: URL_WWW, expectedUrl: EXPECTED_URL })).resolves.toEqual([
      `${URL_WWW}: redirects to "https://example.com/" instead of ${EXPECTED_URL}`,
    ]);
    expect(fetch).toHaveBeenCalledTimes(2);
  });

  it('reports an answer that does not redirect', async () => {
    stubFetch({ status: 200, body: '<title>Issoufi</title>' });
    await expect(checkRedirect({ url: URL_WWW, expectedUrl: EXPECTED_URL })).resolves.toEqual([
      `${URL_WWW}: status 200 instead of a redirect to ${EXPECTED_URL}`,
    ]);
  });

  it('reads a redirect without a body', async () => {
    const fetch = vi.fn(
      async () => new Response(null, { status: 308, headers: { Location: EXPECTED_URL } }),
    );
    vi.stubGlobal('fetch', fetch);
    await expect(checkRedirect({ url: URL_HTTP, expectedUrl: EXPECTED_URL })).resolves.toEqual([]);
  });

  it('reports a failed request', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => {
        throw new TypeError('fetch failed');
      }),
    );
    await expect(checkRedirect({ url: URL_HTTP, expectedUrl: EXPECTED_URL })).resolves.toEqual([
      `${URL_HTTP}: request failed (fetch failed)`,
    ]);
  });

  it('reports a failure that is not an error', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => {
        throw 'offline';
      }),
    );
    await expect(checkRedirect({ url: URL_HTTP, expectedUrl: EXPECTED_URL })).resolves.toEqual([
      `${URL_HTTP}: request failed (offline)`,
    ]);
  });

  it('reports a failure that a template literal cannot write', async () => {
    const failure = Symbol('offline');
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => {
        throw failure;
      }),
    );
    await expect(checkRedirect({ url: URL_HTTP, expectedUrl: EXPECTED_URL })).resolves.toEqual([
      `${URL_HTTP}: request failed (${getErrorMessage(failure)})`,
    ]);
  });

  it.each([
    [undefined, EXPECTED_URL],
    ['issoufi.fr', EXPECTED_URL],
    [URL_HTTP, undefined],
  ])(
    'reports the address %j and the expected address %j without a request',
    async (url, expectedUrl) => {
      const fetch = stubFetch({ location: EXPECTED_URL });
      await expect(checkRedirect({ url, expectedUrl })).resolves.toEqual([
        INVALID_ADDRESSES_PROBLEM,
      ]);
      expect(fetch).not.toHaveBeenCalled();
    },
  );
});

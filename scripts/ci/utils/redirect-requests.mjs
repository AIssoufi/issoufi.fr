// @ts-check
import { MAX_REDIRECT_HOPS } from '../constants/http.mjs';
import { getErrorMessage } from './errors.mjs';
import {
  compareRedirect,
  compareRedirectChain,
  hasValidAddresses,
  resolveRedirectUrl,
} from './redirect-comparison.mjs';

/** @typedef {import('./redirect-comparison.mjs').RedirectAnswer} RedirectAnswer */

/**
 * Requests an address without following its redirect.
 * @param {string} url - Address to request.
 * @returns {Promise<RedirectAnswer>} Its answer, whose body is not read.
 */
const requestWithoutRedirect = async url => {
  // The redirect is what is checked, so it is not followed
  const response = await fetch(url, { redirect: 'manual' });
  await response.body?.cancel();
  return { url, status: response.status, location: response.headers.get('location') };
};

/**
 * Parameters of {@link requestRedirectChain}.
 * @typedef {object} RequestRedirectChainParams
 * @property {string} url - Address to request first.
 * @property {string} expectedUrl - Address that ends the chain, without a request.
 */

/**
 * Requests an address, then each address that it redirects to, one request per hop, until an
 * answer that redirects to the expected address, an answer that does not redirect, a request that
 * fails after the first one, or {@link MAX_REDIRECT_HOPS} answers, which also ends a loop.
 * @param {RequestRedirectChainParams} params
 * @returns {Promise<RedirectAnswer[]>} The answers, in the order of the requests.
 * @throws {Error} When the first request fails.
 */
const requestRedirectChain = async ({ url, expectedUrl }) => {
  const answers = [await requestWithoutRedirect(url)];
  for (let hop = 1; hop < MAX_REDIRECT_HOPS; hop += 1) {
    const nextUrl = resolveRedirectUrl(answers[hop - 1]);
    const isChainOver = nextUrl === '' || nextUrl === expectedUrl;
    if (isChainOver) break;

    try {
      answers.push(await requestWithoutRedirect(nextUrl));
    } catch {
      // The first answer already tells where the chain goes wrong
      break;
    }
  }
  return answers;
};

/**
 * Parameters of {@link checkRedirect}.
 * @typedef {object} CheckRedirectParams
 * @property {string} [url] - Address to request, e.g. `http://issoufi.fr/`.
 * @property {string} [expectedUrl] - Address it must redirect to, normalized as `URL` writes it,
 * e.g. `https://issoufi.fr/`.
 */

/**
 * Requests an address without following its redirect, and checks that it redirects to the
 * expected address in one hop. When it redirects elsewhere, the check follows the chain, one
 * request per hop, to tell a target reached in several hops from a wrong target.
 * @param {CheckRedirectParams} params
 * @returns {Promise<string[]>} The problems found, empty when the address redirects to
 * `expectedUrl` in one hop, as {@link compareRedirectChain} gives them. A first request that
 * fails is a problem too, and a missing or invalid address a single problem, without a request.
 * @example
 * await checkRedirect({ url: 'http://issoufi.fr/', expectedUrl: 'https://issoufi.fr/' }); // []
 */
export const checkRedirect = async ({ url, expectedUrl }) => {
  // compareRedirect reports the invalid addresses
  if (!hasValidAddresses({ url, expectedUrl })) return compareRedirect({ url, expectedUrl });

  try {
    const answers = await requestRedirectChain({
      url: /** @type {string} */ (url),
      expectedUrl: /** @type {string} */ (expectedUrl),
    });
    return compareRedirectChain({ answers, expectedUrl });
  } catch (error) {
    return [`${url}: request failed (${getErrorMessage(error)})`];
  }
};

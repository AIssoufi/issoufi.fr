// @ts-check
import { isRedirectStatus } from './http-statuses.mjs';
import { toList } from './lists.mjs';

/** @import { REDIRECT_STATUSES } from '../constants/http.mjs' */

/**
 * Addresses of a redirect check, read by {@link hasValidAddresses}.
 * @typedef {object} RedirectAddresses
 * @property {string} [url] - Address requested.
 * @property {string} [expectedUrl] - Address it must redirect to.
 */

/**
 * Tells whether both addresses of a redirect check are absolute addresses.
 * @param {RedirectAddresses} addresses
 * @returns {boolean} False when one of them is missing, relative or malformed.
 */
export const hasValidAddresses = ({ url, expectedUrl }) =>
  URL.canParse(url ?? '') && URL.canParse(expectedUrl ?? '');

/**
 * Parameters of {@link resolveRedirectUrl}.
 * @typedef {object} ResolveRedirectUrlParams
 * @property {string} [url] - Address that was requested, against which a relative location is
 * resolved.
 * @property {number} [status] - Status the address answered with.
 * @property {string | null} [location] - `Location` header of the answer, `null` when it has none.
 */

/**
 * Reads the address that an answer redirects to, as a browser or curl's `%{redirect_url}` does:
 * the `Location` header of a redirect status, resolved against the address requested.
 * @param {ResolveRedirectUrlParams} params
 * @returns {string} The absolute address, normalized as `URL` writes it, or `''` when the status
 * is not one of {@link REDIRECT_STATUSES}, or the location is missing, empty or not a valid
 * address.
 * @example
 * resolveRedirectUrl({ url: 'http://issoufi.fr/', status: 301, location: 'https://issoufi.fr' });
 * // 'https://issoufi.fr/'
 */
export const resolveRedirectUrl = ({ url, status, location }) => {
  // An empty location would resolve to the address requested itself
  const hasValidLocation =
    typeof location === 'string' && location.trim() !== '' && URL.canParse(location, url);
  if (!isRedirectStatus(status) || !hasValidLocation) return '';

  return new URL(location, url).href;
};

/**
 * Parameters of {@link compareRedirect}.
 * @typedef {object} CompareRedirectParams
 * @property {string} [url] - Address that was requested, e.g. `http://issoufi.fr/`.
 * @property {number} [status] - Status it answered with. Missing or not an integer, it is reported
 * as unknown.
 * @property {string | null} [location] - `Location` header of the answer, `null` when it has none.
 * @property {string} [expectedUrl] - Address it must redirect to, normalized as `URL` writes it,
 * e.g. `https://issoufi.fr/`.
 */

/**
 * Compares where an address redirects to with the address it must redirect to.
 * @param {CompareRedirectParams} params
 * @returns {string[]} The problems found, empty when the address redirects to `expectedUrl`, and
 * a single problem when the address or the expected address is missing or invalid.
 * @example
 * compareRedirect({
 *   url: 'https://www.issoufi.fr/',
 *   status: 200,
 *   location: null,
 *   expectedUrl: 'https://issoufi.fr/',
 * }); // ['https://www.issoufi.fr/: status 200 instead of a redirect to https://issoufi.fr/']
 */
export const compareRedirect = ({ url, status, location, expectedUrl }) => {
  if (!hasValidAddresses({ url, expectedUrl })) {
    return ['A redirect check without a valid address and expected address cannot be compared'];
  }

  if (!isRedirectStatus(status)) {
    const servedStatus = Number.isInteger(status) ? status : 'unknown';
    return [`${url}: status ${servedStatus} instead of a redirect to ${expectedUrl}`];
  }

  const redirectUrl = resolveRedirectUrl({ url, status, location });
  if (redirectUrl === '') {
    return [`${url}: redirect without a valid location instead of ${expectedUrl}`];
  }
  if (redirectUrl !== expectedUrl) {
    return [`${url}: redirects to "${redirectUrl}" instead of ${expectedUrl}`];
  }
  return [];
};

/**
 * Answer of an address to a request that does not follow its redirect: one hop of a chain of
 * redirects.
 * @typedef {object} RedirectAnswer
 * @property {string} [url] - Address requested.
 * @property {number} [status] - Status it answered with.
 * @property {string | null} [location] - `Location` header of the answer, `null` when it has none.
 */

/**
 * Reads the addresses that a chain of answers redirects to, hop after hop, up to the first answer
 * that does not redirect to a valid address.
 * @param {(RedirectAnswer | null | undefined)[]} answers - Answers of the chain, in the order of
 * the requests.
 * @returns {string[]} The addresses, as {@link resolveRedirectUrl} reads them, one per answer
 * before the first one that does not redirect.
 */
const readRedirectUrls = answers => {
  const redirectUrls = answers.map(answer => resolveRedirectUrl({ ...answer }));
  const brokenHopIndex = redirectUrls.indexOf('');
  const hasBrokenHop = brokenHopIndex !== -1;
  return hasBrokenHop ? redirectUrls.slice(0, brokenHopIndex) : redirectUrls;
};

/**
 * Parameters of {@link compareRedirectChain}.
 * @typedef {object} CompareRedirectChainParams
 * @property {(RedirectAnswer | null | undefined)[]} [answers] - Answers of the chain of
 * redirects, in the order of the requests: the address checked, then each address that the
 * previous answer redirects to. Missing or empty, the check has no address.
 * @property {string} [expectedUrl] - Address that the first answer must redirect to, normalized as
 * `URL` writes it, e.g. `https://issoufi.fr/`.
 */

/**
 * Compares a chain of redirects with the address that its first answer must redirect to, in one
 * hop: a target reached through another address costs visitors and search engines a request more.
 * @param {CompareRedirectChainParams} params
 * @returns {string[]} The problems found, empty when the first answer redirects to `expectedUrl`.
 * When a later answer of the chain redirects to it, a single problem names the addresses in
 * between; otherwise, the problems of the first answer, as {@link compareRedirect} gives them.
 * @example
 * compareRedirectChain({
 *   answers: [
 *     { url: 'http://www.issoufi.fr/', status: 301, location: 'https://www.issoufi.fr/' },
 *     { url: 'https://www.issoufi.fr/', status: 301, location: 'https://issoufi.fr/' },
 *   ],
 *   expectedUrl: 'https://issoufi.fr/',
 * });
 * // ['http://www.issoufi.fr/: reaches https://issoufi.fr/ in 2 redirects instead of 1, through
 * // "https://www.issoufi.fr/"']
 */
export const compareRedirectChain = ({ answers, expectedUrl }) => {
  const chain = toList(answers);
  const firstAnswer = { ...chain[0] };
  const problems = compareRedirect({ ...firstAnswer, expectedUrl });

  const redirectUrls = readRedirectUrls(chain);
  const hopCount = redirectUrls.indexOf(expectedUrl ?? '') + 1;
  const isReachedInLaterHop =
    hopCount > 1 && hasValidAddresses({ url: firstAnswer.url, expectedUrl });
  if (!isReachedInLaterHop) return problems;

  const throughUrls = redirectUrls.slice(0, hopCount - 1).map(redirectUrl => `"${redirectUrl}"`);
  return [
    `${firstAnswer.url}: reaches ${expectedUrl} in ${hopCount} redirects instead of 1, through ` +
      throughUrls.join(', '),
  ];
};

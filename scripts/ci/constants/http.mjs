// @ts-check
// Statuses and headers of the HTTP answers that the checks of a deployed site read.

/** HTTP status of a page served normally. */
export const HTTP_OK = 200;

/** HTTP status of the not found page. */
export const HTTP_NOT_FOUND = 404;

/** HTTP statuses of a redirect, whose `Location` header gives the new address. */
export const REDIRECT_STATUSES = [301, 302, 303, 307, 308];

/**
 * Number of answers that the redirect check reads from an address, one per hop, before it stops
 * following its redirects: enough to tell a target reached in a few hops from a chain that never
 * ends, while a browser follows 20.
 */
export const MAX_REDIRECT_HOPS = 5;

/** Parameters of the `Content-Type` of a response, after its media type, e.g. `; charset=utf-8`. */
export const MEDIA_TYPE_PARAMETERS_PATTERN = /;.*$/s;

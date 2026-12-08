// @ts-check
import { REDIRECT_STATUSES } from '../constants/http.mjs';

/**
 * Tells whether an HTTP status is a redirect, whose `Location` header gives the new address.
 * @param {unknown} status - Status to check.
 * @returns {boolean} True for one of {@link REDIRECT_STATUSES}.
 */
export const isRedirectStatus = status =>
  REDIRECT_STATUSES.some(redirectStatus => redirectStatus === status);

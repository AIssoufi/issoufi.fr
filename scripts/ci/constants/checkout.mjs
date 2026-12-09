// @ts-check
// Checkout steps of the workflows, whose credentials `check-checkout-credentials.mjs` checks.

/**
 * Reference of `actions/checkout` at any version, e.g. `actions/checkout@v7`. GitHub reads the
 * owner and the name of an action in any case.
 */
export const CHECKOUT_ACTION_PATTERN = /^actions\/checkout@/i;

/**
 * Input of `actions/checkout` that keeps the token of the job, or the SSH key that the step
 * passes, in the git config of the checkout for every later step of the job. It defaults to true.
 */
export const PERSIST_CREDENTIALS_INPUT = 'persist-credentials';

/** Value of {@link PERSIST_CREDENTIALS_INPUT} that drops the credentials once the checkout ends. */
export const CREDENTIALS_DROPPED_VALUE = 'false';

/** Value of {@link PERSIST_CREDENTIALS_INPUT} that keeps them, which a comment must explain. */
export const CREDENTIALS_KEPT_VALUE = 'true';

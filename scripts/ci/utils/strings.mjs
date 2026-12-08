// @ts-check

/**
 * Tells whether a value is a string with at least one character.
 * @param {unknown} value - Value to check.
 * @returns {boolean} False for `''` and for a value that is not a string.
 */
export const isNonEmptyString = value => typeof value === 'string' && value !== '';

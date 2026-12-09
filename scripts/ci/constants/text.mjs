// @ts-check
// Line breaks of the texts that the scripts read and write.

/**
 * Line break of any platform, which a step output of GitHub Actions cannot hold, and before which
 * the summary of the screenshot comparison cuts the error of a screen, and on which
 * `REDIRECTS_FILE` (`redirect-rules.mjs`) splits its lines.
 */
export const LINE_BREAK_PATTERN = /[\r\n]/;

/** Line break of a text file, a Windows one counting as one break, so that lines are numbered. */
export const TEXT_LINE_BREAK_PATTERN = /\r?\n/;

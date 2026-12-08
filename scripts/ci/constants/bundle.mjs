// @ts-check
// Budgets of the scripts and style sheets of the build, and the large files of the build, which
// `check-bundle-size.mjs` checks.

/**
 * Maximum gzip size, in bytes, of all the scripts and style sheets of the build together, every
 * chunk included. In October 2026, once split per route (issue #27), they weighed 188.9 kB, of
 * which 131.3 kB in the main chunk, down from a single bundle of 225.3 kB. Drawing the burger icon
 * in CSS (issue #191) then took them from 195.1 kB to 145.9 kB: the 48.4 kB chunk of lottie-web
 * went, and the main chunk lost the animation and its hook, from 137.1 kB to 136.3 kB. The margin
 * leaves room for React 19.3, which adds about 9.3 kB, and about 15 kB more: a library as heavy
 * as lottie-web fails the build.
 */
export const SCRIPT_BUDGET_GZIP_BYTES = 170_000;

/**
 * Maximum gzip size, in bytes, of the scripts and style sheets that the home page loads before it
 * renders: those that its HTML file (`HOME_PAGE_FILE`, `build.mjs`) references. Tighter than
 * {@link SCRIPT_BUDGET_GZIP_BYTES}, so that code added to the main chunk fails the build even
 * when the total stays under its budget. In October 2026 the home page loaded the main chunk
 * alone, 131.9 kB; the margin leaves room for React 19.3, which adds about 9.3 kB. In December
 * 2026, at 147.4 kB, importing styled-components without the value transform of xstyled took it
 * to 141.5 kB (docs/decisions/0029-styled-components-without-xstyled-transform.md). When the
 * margin falls under about 3 kB again, the saving kept in reserve by issue #342 comes next:
 * replacing i18next and react-i18next with about 100 lines of tested code, measured there at
 * about 15 kB.
 */
export const INITIAL_LOAD_BUDGET_GZIP_BYTES = 150_000;

/**
 * Why the initial load cannot be checked when the home page (`HOME_PAGE_FILE`, `build.mjs`)
 * references none of the scripts of the build, written after its file name in the job summary
 * and in the error annotation.
 */
export const MISSING_INITIAL_LOAD_REASON = 'references no script or style sheet of the build';

/**
 * Size, in bytes, above which a file of the build is reported as worth compressing: an image, the
 * CV or any other file that the script budgets leave out.
 */
export const LARGE_FILE_BYTES = 500_000;

/** Bytes per kilobyte: the decimal unit Vite uses in its build report. */
export const BYTES_PER_KILOBYTE = 1000;

/** Files counted in the script budget. */
export const SCRIPT_FILE_PATTERN = /\.(js|css)$/;

/** Images of the build: the warning about a large one also advises a lighter format. */
export const IMAGE_FILE_PATTERN = /\.(png|jpe?g|gif|webp|avif|svg)$/i;

/** Advice written after the size of an image of the build over {@link LARGE_FILE_BYTES}. */
export const LARGE_IMAGE_ADVICE = 'Compress it or convert it to WebP or AVIF.';

/**
 * Advice written after the size of another file of the build over {@link LARGE_FILE_BYTES}, such
 * as a PDF.
 */
export const LARGE_FILE_ADVICE = 'Compress it.';

import { isNonBlankString } from '../../../../../utils/strings.ts';
import { WHITE_SPACE_PATTERN } from './constants.ts';
import type { AnimationFile, AnimationSource, AnimationSources } from './types.ts';

/** Whether a value is a URL that a `srcset` can name: a string with text and no white space. */
const isSrcSetUrl = (url: unknown): url is string =>
  isNonBlankString(url) && !WHITE_SPACE_PATTERN.test(url);

/**
 * Whether the media query of a file is one that a `source` can name: none, for every screen, or a
 * string with text. Any other value leaves the file out, since a browser would give it to screens
 * the data did not mean.
 */
const isValidMedia = (media: unknown): media is string | undefined =>
  media === undefined || isNonBlankString(media);

/** Whether an item of the JSON data is a file of an animation that a `picture` can name. */
const isAnimationFile = (file: unknown): file is AnimationFile => {
  const isObject = typeof file === 'object' && file !== null;
  if (!isObject) return false;

  const { url, media } = file as Partial<Record<keyof AnimationFile, unknown>>;
  return isSrcSetUrl(url) && isValidMedia(media);
};

/** Whether a file of an animation is for every screen, without a media query. */
const isForEveryScreen = (file: AnimationFile): boolean => file.media === undefined;

/** Whether a file of an animation is for the screens of its media query only: a `source`. */
const isForSomeScreens = (file: AnimationFile): file is AnimationSource => file.media !== undefined;

/**
 * Builds the files of the `picture` of an animation from its data: a `source` for each file for
 * some screens, in the order of the data, which is the order in which the browser tries them, and
 * the first file for every screen as the `src` of its `img`, which the browser takes when no media
 * query matches the screen.
 *
 * @param files - `animations` of a project, which may come from JSON with missing or wrong fields.
 * @returns `undefined` without a valid file for every screen. A file without a URL, with a URL
 * holding white space or with a media query that is no string with text is left out, and so is a
 * file that the browser would never reach: after the first file for every screen, or for the same
 * media query as an earlier file.
 *
 * @example
 * getAnimationSources([
 *   { url: '/fanal-1440.avif', media: '(min-width: 520px)' },
 *   { url: '/fanal-960.avif' },
 * ]);
 * // { sources: [{ url: '/fanal-1440.avif', media: '(min-width: 520px)' }],
 * //   src: '/fanal-960.avif' }
 */
export function getAnimationSources(files?: unknown): AnimationSources | undefined {
  if (!Array.isArray(files)) return undefined;

  const validFiles = files.filter(isAnimationFile);
  const forEveryScreenIndex = validFiles.findIndex(isForEveryScreen);
  const forEveryScreen = validFiles[forEveryScreenIndex];
  if (!forEveryScreen) return undefined;

  const forSomeScreens = validFiles.slice(0, forEveryScreenIndex).filter(isForSomeScreens);
  const isFirstForItsScreens = (file: AnimationSource, index: number) =>
    forSomeScreens.findIndex(({ media }) => media === file.media) === index;
  const sources = forSomeScreens
    .filter(isFirstForItsScreens)
    .map(({ url, media }) => ({ url, media }));
  return { sources, src: forEveryScreen.url };
}

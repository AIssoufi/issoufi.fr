import { isNonBlankString } from '../../../../../utils/strings.ts';
import { VIDEO_TYPES } from './constants.ts';
import type { VideoFile, VideoType } from './types.ts';

/** Whether a value is one of the formats of {@link VIDEO_TYPES}. */
const isVideoType = (value: unknown): value is VideoType =>
  VIDEO_TYPES.some(videoType => videoType === value);

/**
 * Whether the media query of a file is one that a `source` can name: none, for every screen, or a
 * string with text. Any other value leaves the file out, since a browser would give it to screens
 * the data did not mean.
 */
const isValidMedia = (media: unknown): media is string | undefined =>
  media === undefined || isNonBlankString(media);

/** Whether an item of the JSON data is a file of a video that a `source` can name. */
const isVideoFile = (file: unknown): file is VideoFile => {
  const isObject = typeof file === 'object' && file !== null;
  if (!isObject) return false;

  const { url, type, media } = file as Partial<Record<keyof VideoFile, unknown>>;
  return isNonBlankString(url) && isVideoType(type) && isValidMedia(media);
};

/** Parameters of {@link hidesLaterFile}. */
interface HidesLaterFileParams {
  /** File that comes first in the list, which the browser tries first. */
  earlier: VideoFile;
  /** File that comes after it. */
  later: VideoFile;
}

/**
 * Whether an earlier file of a video hides a later one, which the browser would then never reach:
 * of the same format, it takes every screen that the later one takes, since it names no media
 * query or the same one.
 */
const hidesLaterFile = ({ earlier, later }: HidesLaterFileParams): boolean => {
  const isSameFormat = earlier.type === later.type;
  const takesEveryScreen = earlier.media === undefined;
  const takesSameScreens = earlier.media === later.media;
  return isSameFormat && (takesEveryScreen || takesSameScreens);
};

/**
 * Keeps the files of a video that a `source` can name, in the order of the data, which is the
 * order in which the browser tries them: it takes the first one whose media query matches the
 * screen and whose format it plays.
 *
 * @param files - `videos` of a project, which may come from JSON with missing or wrong fields.
 * @returns The valid files, none without a list. A file without a URL, of a format outside
 * {@link VIDEO_TYPES} or with a media query that is no string with text is left out, and so is a
 * file that an earlier one of the same format hides, without a media query or with the same one:
 * the browser would never reach it.
 *
 * @example
 * getVideoSources([
 *   { url: '/fanal-1440.mp4', type: 'video/mp4', media: '(min-width: 520px)' },
 *   { url: '/fanal-960.mp4', type: 'video/mp4' },
 * ]); // both files: the 1440 one from 520 px, the 960 one on narrower screens
 */
export function getVideoSources(files?: unknown): VideoFile[] {
  if (!Array.isArray(files)) return [];

  return files.filter(isVideoFile).reduce<VideoFile[]>((keptFiles, file) => {
    const isHidden = keptFiles.some(earlier => hidesLaterFile({ earlier, later: file }));
    return isHidden ? keptFiles : [...keptFiles, file];
  }, []);
}

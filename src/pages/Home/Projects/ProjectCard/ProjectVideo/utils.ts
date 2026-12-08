import { isNonBlankString } from '../../../../../utils/strings.ts';
import { VIDEO_TYPES } from './constants.ts';
import type { VideoFile, VideoType } from './types.ts';

/** Whether a value is one of the formats of {@link VIDEO_TYPES}. */
const isVideoType = (value: unknown): value is VideoType =>
  VIDEO_TYPES.some(videoType => videoType === value);

/** Whether an item of the JSON data is a file of a video that a `source` can name. */
const isVideoFile = (file: unknown): file is VideoFile => {
  const isObject = typeof file === 'object' && file !== null;
  if (!isObject) return false;

  const { url, type } = file as Partial<Record<keyof VideoFile, unknown>>;
  return isNonBlankString(url) && isVideoType(type);
};

/**
 * Keeps the files of a video that a `source` can name, in the order of the data, which is the
 * order in which the browser tries them.
 *
 * @param files - `videos` of a project, which may come from JSON with missing or wrong fields.
 * @returns The valid files, none without a list. A file without a URL, or of a format outside
 * {@link VIDEO_TYPES}, is left out, and so is a file of the same format as an earlier one, which
 * the browser would never reach.
 *
 * @example
 * getVideoSources([
 *   { url: '/fanal.mp4', type: 'video/mp4' },
 *   { url: '/fanal.webm', type: 'video/webm' },
 * ]); // both files, MP4 first
 */
export function getVideoSources(files?: unknown): VideoFile[] {
  if (!Array.isArray(files)) return [];

  const filesByType = new Map<VideoType, VideoFile>();
  files.filter(isVideoFile).forEach(file => {
    if (!filesByType.has(file.type)) filesByType.set(file.type, file);
  });
  return [...filesByType.values()];
}

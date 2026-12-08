import type { VIDEO_TYPES } from './constants.ts';

/** Format of a file of a video, among {@link VIDEO_TYPES}. */
export type VideoType = (typeof VIDEO_TYPES)[number];

/** One file of the looping video of a project: the same video as the other files, in one format. */
export interface VideoFile {
  /**
   * Absolute URL of the file at the root of `public/`, e.g. `/fanal-960.mp4`, written whole: the
   * standalone build rewrites it into a relative URL, which it does for the root of `public/` only.
   */
  url: string;
  /** Format of the file, the `type` of its `source`, so a browser skips what it cannot play. */
  type: VideoType;
  /**
   * Media query of the screens that take this file, the `media` of its `source`, such as
   * `(min-width: 520px)`: a browser skips the file on the other screens, and reaches the next
   * one. Without it, every screen takes the file.
   */
  media?: string;
}

/** One file of the looping animation of a project: the same animation as the other files. */
export interface AnimationFile {
  /**
   * Absolute URL of the animated AVIF image at the root of `public/`, e.g. `/fanal-960.avif`,
   * written whole: the standalone build rewrites it into a relative URL, which it does for the root
   * of `public/` only.
   */
  url: string;
  /**
   * Media query of the screens that take this file, the `media` of its `source`, such as
   * `(min-width: 520px)`: a browser skips the file on the other screens, and reaches the next
   * one. Without it, every screen takes the file, the `src` of the `img`.
   */
  media?: string;
}

/** File of an animation for some screens only: a `source` of its `picture`. */
export interface AnimationSource {
  /** Absolute URL of the file, the `srcset` of the `source`. */
  url: string;
  /** Media query of the screens that take it, the `media` of the `source`. */
  media: string;
}

/** Files of an animation as its `picture` names them, built by `getAnimationSources`. */
export interface AnimationSources {
  /**
   * Files for some screens, in the order the browser tries them: it takes the first one whose
   * media query matches the screen, and {@link src} when none does.
   */
  sources: AnimationSource[];
  /** URL of the file for every other screen, the `src` of the `img`. */
  src: string;
}

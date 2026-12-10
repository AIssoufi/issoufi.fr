import type { PROJECT_FILTERS } from './constants.ts';

/** Filter of the projects section, which shows the projects that match it. */
export type ProjectFilter = (typeof PROJECT_FILTERS)[number];

/**
 * One personal project of the projects section of the home page, as stored in
 * `.data/projects.json`, with translation keys in place of its name, type and description, so that
 * every language shows its own.
 */
export interface ProjectData {
  /** Unique number of the project, used as the React key. */
  id: number;
  /** Key of its name under `projects.names` in the translations, e.g. `chess`. */
  nameKey?: string;
  /** Key of its type under `projects.types` in the translations, e.g. `game`. */
  typeKey?: string;
  /** Key of its description under `projects.descriptions` in the translations, e.g. `chess`. */
  descriptionKey?: string;
  /**
   * Whether the project leads the section, on a card as wide as the grid from the `tablet`
   * breakpoint. Only the first project has it.
   */
  featured?: boolean;
  /**
   * Files of its screenshot, one per width of `docs/assets.md` up to the width of the original,
   * each an absolute URL of a WebP file of `public/`.
   */
  thumbnails?: unknown;
  /**
   * Files of its looping animation, which shows over the screenshot, in the order the browser
   * tries them: each an absolute URL of an animated AVIF image at the root of `public/`, with the
   * media query of the screens it is for, but the last one, for every screen. The screenshot shows
   * alone without them.
   */
  animations?: unknown;
  /** Address of the project online. */
  url?: string;
  /** Address of its code on GitHub. */
  githubUrl?: string;
  /** Address of its design system, such as its Storybook. */
  designSystemUrl?: string;
  /** Address of the documentation of its API. */
  apiUrl?: string;
  /** Technologies of the project, proper names written the same in every language. */
  technologies?: string[];
}

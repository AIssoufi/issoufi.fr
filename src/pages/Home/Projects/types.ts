/**
 * One personal project of the projects section of the home page, as stored in
 * `.data/projects.json`, with translation keys in place of its name and type, so that every
 * language shows its own.
 */
export interface ProjectData {
  /** Unique number of the project, used as the React key. */
  id: number;
  /** Key of its name under `projects.names` in the translations, e.g. `chess`. */
  nameKey?: string;
  /** Key of its type under `projects.types` in the translations, e.g. `webApp`. */
  typeKey?: string;
  /**
   * Files of its screenshot, one per width of `docs/assets.md` up to the width of the original,
   * each an absolute URL of a WebP file of `public/`.
   */
  thumbnails?: unknown;
  /** Address of the project online. */
  url?: string;
  /** Address of its code on GitHub. */
  githubUrl?: string;
  /** Technologies of the project, proper names written the same in every language. */
  technologies?: string[];
}

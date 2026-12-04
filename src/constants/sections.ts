/**
 * Ids of the sections of the home page, in the order it shows them: each is the `id` of its
 * `<section>`, the fragment of its link in the section menu (`/#projects`), and the key of its
 * title under `sections` in the translations. `public/_redirects` sends the former `/projects` and
 * `/experiences` pages to their fragments.
 */
export const HOME_SECTION_IDS = ['about', 'experiences', 'projects', 'contact'] as const;

/** Id of a section of the home page. */
export type HomeSectionId = (typeof HOME_SECTION_IDS)[number];

/** Digits of the number of a section, which a zero pads at the start: `01`. */
export const SECTION_NUMBER_DIGITS = 2;

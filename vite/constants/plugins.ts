/**
 * Name of the plugin of `vite.config.ts` that writes the HTML file of each page, by which the
 * standalone build finds it to call its API (see `PageMetaApi`).
 */
export const PAGE_META_PLUGIN_NAME = 'page-meta';

/**
 * Name of the plugin of `vite.config.ts` that adds the web fonts to the head of every page, by
 * which the standalone build finds it to call its API (see `FontFacesApi`).
 */
export const FONT_FACES_PLUGIN_NAME = 'font-faces';

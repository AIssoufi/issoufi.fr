import type { Rolldown } from 'vite';

/** Name that Rolldown gives to the chunk of an `index` module, after its file name. */
export const INDEX_CHUNK_NAME = 'index';

/** Name of a chunk when Rolldown gives it none. */
export const FALLBACK_CHUNK_NAME = 'chunk';

/**
 * Name of the chunk of the libraries of `node_modules` that the first load of a page needs, such
 * as React, styled-components or i18next. They change less often than the code of the site, so a
 * browser keeps this chunk across most deploys.
 */
export const VENDOR_CHUNK_NAME = 'vendor';

/** Path of a module of a library, in a `node_modules` folder, on every system. */
export const NODE_MODULES_PATTERN = /[\\/]node_modules[\\/]/;

/**
 * Tag that Rolldown gives to the modules that an entry imports statically, directly or not: those
 * of the first load of a page, as opposed to the modules that only the lazy pages import.
 */
const INITIAL_MODULE_TAG = '$initial';

/**
 * Groups of modules that the build puts in chunks of their own name, where Rolldown would name a
 * shared chunk after one of its modules (`Page`, for a chunk of React and the translations): the
 * libraries of the first load, in the {@link VENDOR_CHUNK_NAME} chunk. The modules of the site stay
 * in the main chunk, which the lazy not found page imports, and the runtime of Rolldown, which
 * both chunks use, in a chunk of its own, which the group does not take.
 *
 * The group takes the modules of the first load only ({@link INITIAL_MODULE_TAG}), which every
 * page loads anyway: a library that only a lazy page uses keeps a chunk of its own, which only that
 * page preloads.
 * @see https://rolldown.rs/in-depth/manual-code-splitting
 */
export const CODE_SPLITTING_GROUPS: Rolldown.CodeSplittingGroup[] = [
  { name: VENDOR_CHUNK_NAME, test: NODE_MODULES_PATTERN, tags: [INITIAL_MODULE_TAG] },
];

/** Separators of the folders in a module path, on every system. */
export const PATH_SEPARATOR_PATTERN = /[\\/]/;

/** Folder of the pages, from the root of the project, with `/` separators. */
export const PAGES_DIR = 'src/pages';

/** File of a page folder that `App.tsx` imports lazily, so the module of the page chunk. */
export const PAGE_ENTRY_FILE = 'index.ts';

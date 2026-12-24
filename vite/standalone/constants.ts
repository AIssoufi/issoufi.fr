import { SITEMAP_FILE_NAME } from '../../src/utils/sitemap.ts';
import { HEADERS_FILE_NAME, REDIRECTS_FILE_NAME, ROBOTS_FILE_NAME } from '../constants/files.ts';

/**
 * Folder of the standalone build, next to `dist`: the site in one HTML file that a visitor opens
 * from the disk. Gitignored, like `dist`.
 */
export const STANDALONE_OUT_DIR = 'dist-standalone';

/** Only page of the standalone build, which shows every route through the hash of its URL. */
export const STANDALONE_PAGE_FILE_NAME = 'index.html';

/** File of the standalone build that tells a visitor how to open it. */
export const STANDALONE_README_FILE_NAME = 'README.txt';

/** Source of {@link STANDALONE_README_FILE_NAME}, from the root of the project. */
export const STANDALONE_README_SOURCE = 'vite/standalone/README.txt';

/**
 * License of the code, at the root of the project and, under the same name, at the root of the
 * standalone build, which travels without the repository.
 */
export const STANDALONE_LICENSE_FILE_NAME = 'LICENSE.md';

/** Module of the router that the app imports. */
export const ROUTER_MODULE = 'react-router';

/**
 * Module that replaces {@link ROUTER_MODULE} for the app in the standalone build, from the root
 * of the project: the same exports, with a router that reads the hash of the URL.
 */
export const HASH_ROUTER_MODULE = 'vite/standalone/react-router.ts';

/** Folder of the code of the app, from the root of the project. */
export const APP_DIR = 'src';

/**
 * Files at the root of the build that only a web server or a crawler reads, emitted by the
 * plugins of `vite.config.ts` or copied from `public/`: the headers and the redirects of
 * Cloudflare Pages, the sitemap and `robots.txt`. Opened from the disk, the standalone build has no
 * server to read them, and no search engine crawls it.
 */
export const SERVER_ONLY_FILE_NAMES: readonly string[] = [
  HEADERS_FILE_NAME,
  REDIRECTS_FILE_NAME,
  SITEMAP_FILE_NAME,
  ROBOTS_FILE_NAME,
];

/** Name of an HTML file of the build. */
export const HTML_FILE_PATTERN = /\.html$/;

/** Name of a web app manifest of the build, such as `en/manifest.webmanifest`. */
export const WEB_MANIFEST_FILE_PATTERN = /\.webmanifest$/;

/** A quote that opens or closes a string in JavaScript: single, double or back quote. */
export const QUOTE_PATTERN = '["\'`]';

/** Optional backslash before a quote, as in a JSON module that Vite turns into a string. */
export const OPTIONAL_ESCAPE_PATTERN = '\\\\?';

/** Trailing slashes of a folder path. */
export const TRAILING_SLASHES_PATTERN = /\/+$/;

/**
 * Sequences of a script's code that would end its inline `<script>` tag early, or switch the HTML
 * parser to another state: a closing script tag and the start of an HTML comment, in any case.
 */
export const INLINE_SCRIPT_BREAKER_PATTERN = /<(\/script|!--)/gi;

/**
 * Marker that Vite writes in place of the files to preload with each dynamic import, quoted or
 * not, and fills in when it renders a chunk.
 */
export const PRELOAD_MARKER_PATTERN = /"?__VITE_PRELOAD__"?/g;

/** JavaScript for "no file to preload", which Vite's preload helper accepts in place of a list. */
export const NO_PRELOAD = 'void 0';

/**
 * Replacement of {@link INLINE_SCRIPT_BREAKER_PATTERN}: the same sequence with its `<` written
 * `\x3C`, which means the same in a JavaScript string but ends no tag.
 */
export const ESCAPED_INLINE_SCRIPT_BREAKER = '\\x3C$1';

/** Start of a data URL, which holds the content of a file instead of naming it. */
export const DATA_URL_SCHEME = 'data:';

/**
 * A link tag of an HTML page, from `<link` to `>`, with the spaces and the line break before it,
 * so that removing it leaves no blank line.
 */
export const LINK_TAG_PATTERN = /\s*<link\b[^>]*>/gi;

/** `rel` attribute of a link that preloads a file, as `index.html` writes it. */
export const PRELOAD_RELATION_PATTERN = /\srel="preload"/i;

/** `rel` attribute of a link to a web app manifest, as `renderPageHtml` writes it. */
export const MANIFEST_RELATION_PATTERN = /\srel="manifest"/i;

/** `as` attribute of a link that preloads a font file. */
export const FONT_DESTINATION_PATTERN = /\sas="font"/i;

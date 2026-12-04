import { theme } from '../../theme/index.ts';
import { NO_SCRIPT_QUERY } from '../../theme/constants.ts';

/**
 * Media query of the desktop layout, the one of the style files: the identity, the section menu
 * and the actions fill a sticky left column, and the burger button is hidden, so the menu never
 * covers the page.
 */
export const DESKTOP_MEDIA_QUERY = `(min-width: ${theme.screens.desktop})`;

/**
 * Media query of the layouts below desktop, on a phone or a tablet: the burger button opens the
 * section menu over the whole screen.
 */
const MOBILE_MEDIA_QUERY = `(width < ${theme.screens.desktop})`;

/**
 * Media query of the layouts below desktop in a browser that runs no script: links stand for the
 * burger button there, and the menu opens while the fragment of the URL names it (`:target`).
 */
export const NO_SCRIPT_MOBILE_MEDIA_QUERY = `${NO_SCRIPT_QUERY} and ${MOBILE_MEDIA_QUERY}`;

/**
 * `id` of the section menu, which the burger button names as the menu it controls, and which the
 * fragment of the URL names to open it without JavaScript, as in `/#menu`.
 */
export const MOBILE_MENU_ID = 'menu';

/**
 * Attribute that takes an element and its content out of the focus order, clicks and screen
 * readers.
 */
export const INERT_ATTRIBUTE = 'inert';

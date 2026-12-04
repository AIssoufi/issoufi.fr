/**
 * Margins of the viewport that the sections are watched in, as a `rootMargin`: the top 40 % of the
 * screen. The first section of the page with a part in that band is the current one, so a section
 * becomes current once the one before it has left the top of the screen.
 */
export const ACTIVE_SECTION_ROOT_MARGIN = '0px 0px -60% 0px';

/**
 * Share of the last section that must show for it to become current, whatever the band says: all
 * of it, since the end of the page may never bring it up to the band.
 */
export const LAST_SECTION_VISIBLE_RATIO = 1;

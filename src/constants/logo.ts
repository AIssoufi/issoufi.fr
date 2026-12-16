import type { theme } from '../theme/theme.ts';

/** Name of a color of the theme, such as `foreground`. */
type ThemeColorName = keyof typeof theme.colors;

/** A filled block of the logo: a rectangle of its grid, in one color of the theme. */
interface LogoBlock {
  /** Left edge, in units of the grid. */
  x: number;
  /** Top edge, in units of the grid, the y axis pointing down, as in SVG. */
  y: number;
  /** Width, in units of the grid. */
  width: number;
  /** Height, in units of the grid. */
  height: number;
  /** Color of the theme that fills it. */
  color: ThemeColorName;
}

/**
 * Side of the square grid that the logo is drawn on, in its own units: the view box of a drawing
 * of the logo, and the size of the SVG favicon (`FAVICON_SIZE` of `scripts/icons/constants.mjs`),
 * which draws it on a tile of the whole grid.
 */
export const LOGO_GRID_SIZE = 64;

/**
 * The logo of the site, a lowercase i for issoufi.fr drawn as two filled blocks, without a font,
 * centered on its grid: its dot, lit in lime like the cursor of a terminal, then its stem. The
 * dot of a logo in a page may blink; the one of an icon stays lit, since browsers and home
 * screens animate no icon. `pnpm icons` draws the favicons and the app icons from these blocks.
 */
export const LOGO_BLOCKS = {
  /** The dot of the i, the cursor. */
  dot: { x: 24, y: 11, width: 16, height: 12, color: 'accent-foreground' },
  /** The stem of the i, under its dot. */
  stem: { x: 24, y: 27, width: 16, height: 26, color: 'foreground' },
} as const satisfies Record<string, LogoBlock>;

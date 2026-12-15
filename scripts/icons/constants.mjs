// @ts-check

/**
 * Modules of the site read by the script through Vite (`loadSiteModules`), which compiles their
 * TypeScript: the design tokens, for the colors, the blocks of the logo and their grid, and the
 * icons to draw, with their files and sizes. Paths are relative to the project root.
 */
export const SOURCE_MODULES = {
  theme: '/src/theme/theme.ts',
  logo: '/src/constants/logo.ts',
  icons: '/src/utils/icons.ts',
};

/**
 * Width and height of the SVG favicon, in the units of its view box: the grid of the logo
 * (`LOGO_GRID_SIZE` of `src/constants/logo.ts`), so that the favicon draws the blocks of the
 * logo where the design puts them. Vector, it is sharp at any size, and its coordinates are
 * rounded to a hundredth of these units.
 */
export const FAVICON_SIZE = 64;

/**
 * Sizes of the images of the ICO favicon, in pixels: those of the tabs and of the bookmarks, on
 * screens of 1, 2 and 3 device pixels per CSS pixel.
 */
export const ICO_SIZES_PX = [16, 32, 48];

/** Radius of the corners of a tile, as a share of its width, close to the one of iOS icons. */
export const TILE_CORNER_RADIUS_RATIO = 0.2;

/**
 * Radius of the safe zone of a maskable icon, as a share of its width: the circle of 80 % of its
 * width at its center, which every shape of a home screen keeps.
 * @see https://www.w3.org/TR/appmanifest/#icon-masks
 */
export const MASKABLE_SAFE_ZONE_RADIUS_RATIO = 0.4;

/**
 * Layout of each icon of `APP_ICONS` (`src/utils/icons.ts`), by role. Every icon draws the logo
 * at the share of its width that the logo takes of its grid, as the design shows it at every
 * size: on a tile with rounded corners for those shown as they are; on a square that fills the
 * icon for those that the system crops to its own shape, iOS rounding the corners of the Apple
 * touch icon, and Android cropping the maskable icon, whose logo stays in its safe zone.
 * @type {Record<string, import('./utils/logo.mjs').IconLayout>}
 */
export const ICON_LAYOUTS = {
  legacyFavicon: { shape: 'tile' },
  favicon: { shape: 'tile' },
  appleTouch: { shape: 'square' },
  small: { shape: 'tile' },
  large: { shape: 'tile' },
  maskable: { shape: 'square', safeZoneRadiusRatio: MASKABLE_SAFE_ZONE_RADIUS_RATIO },
};

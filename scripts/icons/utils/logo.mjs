// @ts-check
// Places the logo of the site, the blocks of `LOGO_BLOCKS` (src/constants/logo.ts), in each icon
// of the site, and draws the icon around it as an SVG: the favicon as it is, the other icons as
// the page that Chromium saves as a PNG.

/** Decimals of the coordinates of the shapes: a hundredth of a unit of the icon. */
const COORDINATE_DECIMALS = 2;

/** Namespace of the SVG elements. */
const SVG_NAMESPACE = 'http://www.w3.org/2000/svg';

/**
 * A block of the logo, as `LOGO_BLOCKS` gives it: a rectangle of its grid, in a color of the
 * theme, the y axis pointing down, as in SVG.
 * @typedef {object} LogoBlock
 * @property {number} x - Left edge, in units of the grid.
 * @property {number} y - Top edge, in units of the grid.
 * @property {number} width - Width, in units of the grid.
 * @property {number} height - Height, in units of the grid.
 * @property {string} color - Name of the color of the theme that fills it, e.g. `foreground`.
 */

/**
 * A filled rectangle, in the units of the grid of the logo or of an icon.
 * @typedef {object} FilledBlock
 * @property {number} x - Left edge.
 * @property {number} y - Top edge.
 * @property {number} width - Width.
 * @property {number} height - Height.
 * @property {string} fill - CSS color that fills it, e.g. `#c8f560`.
 */

/**
 * Parameters of {@link fillBlocks}.
 * @typedef {object} FillBlocksParams
 * @property {LogoBlock[]} blocks - Blocks of the logo, in the order they are drawn.
 * @property {Record<string, string>} colors - Colors of the theme, by name.
 */

/**
 * Gives each block of the logo the color of the theme that its `color` names.
 * @param {FillBlocksParams} params
 * @returns {FilledBlock[]} The blocks, in the same order, each with its CSS color.
 * @throws {Error} For a block whose color the theme lacks, which would draw it black.
 * @example
 * fillBlocks({ blocks: Object.values(LOGO_BLOCKS), colors: theme.colors });
 * // [{ x: 24, y: 11, width: 16, height: 12, fill: '#c8f560' }, …]
 */
export const fillBlocks = ({ blocks, colors }) =>
  blocks.map(({ x, y, width, height, color }) => {
    const fill = colors[color];
    if (typeof fill !== 'string') throw new Error(`No color "${color}" in the theme for the logo`);

    return { x, y, width, height, fill };
  });

/**
 * Box around the blocks of the logo, with the y axis pointing down, as in SVG.
 * @typedef {object} Box
 * @property {number} minX - Left edge.
 * @property {number} minY - Top edge.
 * @property {number} maxX - Right edge.
 * @property {number} maxY - Bottom edge.
 */

/**
 * Finds the box around rectangles.
 * @param {Pick<FilledBlock, 'x' | 'y' | 'width' | 'height'>[]} blocks - Rectangles to enclose.
 * @returns {Box} Their box, all zeros without rectangles.
 * @example
 * getBlocksBox([
 *   { x: 24, y: 11, width: 16, height: 12 },
 *   { x: 24, y: 27, width: 16, height: 26 },
 * ]); // { minX: 24, minY: 11, maxX: 40, maxY: 53 }
 */
export const getBlocksBox = blocks => {
  if (blocks.length === 0) return { minX: 0, minY: 0, maxX: 0, maxY: 0 };

  return {
    minX: Math.min(...blocks.map(({ x }) => x)),
    minY: Math.min(...blocks.map(({ y }) => y)),
    maxX: Math.max(...blocks.map(({ x, width }) => x + width)),
    maxY: Math.max(...blocks.map(({ y, height }) => y + height)),
  };
};

/**
 * A point, in the units of the grid of the logo or of an icon.
 * @typedef {object} Point
 * @property {number} x - Abscissa.
 * @property {number} y - Ordinate, pointing down.
 */

/**
 * Parameters of {@link getFarthestCornerDistance}.
 * @typedef {object} GetFarthestCornerDistanceParams
 * @property {Box} box - Box of the logo.
 * @property {Point} center - Point to measure from, such as the center of the icon.
 */

/**
 * Measures how far the logo reaches from a point: the distance to the corner of its box that is
 * the farthest from it, the one that leaves a circle around that point first.
 * @param {GetFarthestCornerDistanceParams} params
 * @returns {number} The distance, in the units of the box.
 * @example
 * getFarthestCornerDistance({
 *   box: { minX: 24, minY: 11, maxX: 40, maxY: 53 },
 *   center: { x: 32, y: 32 },
 * }); // 22.47…, the corners at 8 units across and 21 down or up
 */
export const getFarthestCornerDistance = ({ box, center }) =>
  Math.hypot(
    Math.max(Math.abs(box.minX - center.x), Math.abs(box.maxX - center.x)),
    Math.max(Math.abs(box.minY - center.y), Math.abs(box.maxY - center.y)),
  );

/**
 * Layout of an icon around the logo.
 * @typedef {object} IconLayout
 * @property {'tile' | 'square'} shape - Background: a tile with rounded corners, transparent
 * around them, or a square that fills the icon, for the systems that crop it to their own shape.
 * @property {number} [safeZoneRadiusRatio] - Radius of the circle at the center of the icon that
 * the logo stays in, as a share of its width, for an icon that Android crops to the shape of its
 * home screen. Without it, the logo keeps the size it has on its grid.
 */

/**
 * Scale and offset that place the logo in an icon, from the units of its grid to those of the
 * icon.
 * @typedef {object} LogoTransform
 * @property {number} scale - Units of the icon per unit of the grid.
 * @property {number} translateX - Abscissa of the left edge of the grid in the icon.
 * @property {number} translateY - Ordinate of the top edge of the grid in the icon.
 */

/**
 * Parameters of {@link getLogoTransform}.
 * @typedef {object} GetLogoTransformParams
 * @property {Box} box - Box of the logo, in units of its grid.
 * @property {number} gridSize - Side of the grid of the logo, `LOGO_GRID_SIZE`.
 * @property {number} size - Width and height of the icon.
 * @property {IconLayout} layout - Layout of the icon.
 */

/**
 * Scales the grid of the logo to the icon, its center on the center of the icon, so that the
 * logo takes the same share of every icon as of its grid; or shrinks it around that center when
 * a corner of its box would leave the safe zone of the layout.
 * @param {GetLogoTransformParams} params
 * @returns {LogoTransform} The transform, with a scale of 0 for a grid without a size, on which
 * nothing is drawn.
 * @example
 * const box = { minX: 24, minY: 11, maxX: 40, maxY: 53 };
 * getLogoTransform({ box, gridSize: 64, size: 512, layout: { shape: 'square' } });
 * // { scale: 8, translateX: 0, translateY: 0 }
 */
export const getLogoTransform = ({ box, gridSize, size, layout }) => {
  const hasGrid = Number.isFinite(gridSize) && gridSize > 0;
  if (!hasGrid) return { scale: 0, translateX: size / 2, translateY: size / 2 };

  const gridCenter = gridSize / 2;
  const reach = getFarthestCornerDistance({ box, center: { x: gridCenter, y: gridCenter } });
  const hasSafeZone = layout.safeZoneRadiusRatio !== undefined && reach > 0;
  const safeZoneScale = hasSafeZone
    ? (Number(layout.safeZoneRadiusRatio) * size) / reach
    : Number.POSITIVE_INFINITY;
  const scale = Math.min(size / gridSize, safeZoneScale);
  const translate = size / 2 - gridCenter * scale;
  return { scale, translateX: translate, translateY: translate };
};

/**
 * Parameters of {@link placeBlocks}.
 * @typedef {object} PlaceBlocksParams
 * @property {FilledBlock[]} blocks - Blocks of the logo, in units of its grid.
 * @property {LogoTransform} transform - Transform that places them in the icon.
 */

/**
 * Moves the blocks of the logo from its grid into an icon.
 * @param {PlaceBlocksParams} params
 * @returns {FilledBlock[]} The blocks, in the units of the icon, in the same order.
 * @example
 * placeBlocks({
 *   blocks: [{ x: 24, y: 11, width: 16, height: 12, fill: '#c8f560' }],
 *   transform: { scale: 0.25, translateX: 0, translateY: 0 },
 * }); // [{ x: 6, y: 2.75, width: 4, height: 3, fill: '#c8f560' }]
 */
export const placeBlocks = ({ blocks, transform: { scale, translateX, translateY } }) =>
  blocks.map(({ x, y, width, height, fill }) => ({
    x: translateX + x * scale,
    y: translateY + y * scale,
    width: width * scale,
    height: height * scale,
    fill,
  }));

/**
 * Writes a coordinate of a shape, rounded to {@link COORDINATE_DECIMALS} decimals, without
 * trailing zeros.
 * @param {number} value - Coordinate.
 * @returns {string} The coordinate, e.g. `12.5`, `0` for a negative zero.
 */
export const formatCoordinate = value => {
  const rounded = Number(value.toFixed(COORDINATE_DECIMALS));
  return String(Object.is(rounded, -0) ? 0 : rounded);
};

/**
 * Parameters of {@link renderIconSvg}.
 * @typedef {object} RenderIconSvgParams
 * @property {FilledBlock[]} blocks - Blocks of the logo, in units of its grid, from
 * {@link fillBlocks}.
 * @property {number} gridSize - Side of the grid of the logo, `LOGO_GRID_SIZE`.
 * @property {number} size - Width and height of the icon, in pixels.
 * @property {IconLayout} layout - Layout of the icon.
 * @property {number} cornerRadiusRatio - Radius of the corners of a tile, as a share of its width.
 * @property {string} background - Color of the background of the icon, e.g. `#09090b`.
 */

/**
 * Draws an icon as an SVG: its background, a tile or a square, then each block of the logo as a
 * rectangle, so that it needs no font.
 * @param {RenderIconSvgParams} params
 * @returns {string} The SVG, ending with a line break.
 * @example
 * renderIconSvg({ blocks, gridSize: 64, size: 64, layout, cornerRadiusRatio: 0.2, background });
 * // '<svg … viewBox="0 0 64 64"><rect width="64" height="64" rx="12.8" fill="#09090b"/>…</svg>\n'
 */
export const renderIconSvg = ({
  blocks,
  gridSize,
  size,
  layout,
  cornerRadiusRatio,
  background,
}) => {
  const transform = getLogoTransform({ box: getBlocksBox(blocks), gridSize, size, layout });
  const radius = layout.shape === 'tile' ? formatCoordinate(size * cornerRadiusRatio) : '0';
  const rectangles = placeBlocks({ blocks, transform }).map(
    ({ x, y, width, height, fill }) =>
      `<rect x="${formatCoordinate(x)}" y="${formatCoordinate(y)}" width="${formatCoordinate(width)}" height="${formatCoordinate(height)}" fill="${fill}"/>`,
  );
  return [
    `<svg xmlns="${SVG_NAMESPACE}" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">`,
    `<rect width="${size}" height="${size}" rx="${radius}" fill="${background}"/>`,
    ...rectangles,
    '</svg>\n',
  ].join('');
};

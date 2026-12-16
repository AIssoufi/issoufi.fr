// @vitest-environment node
import { readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';

import { LOGO_BLOCKS, LOGO_GRID_SIZE } from '../../src/constants/logo.ts';
import { theme } from '../../src/theme/theme.ts';
import { APP_ICONS } from '../../src/utils/icons.ts';
import { PUBLIC_DIR } from '../utils/constants.mjs';
import {
  FAVICON_SIZE,
  ICO_SIZES_PX,
  ICON_LAYOUTS,
  MASKABLE_SAFE_ZONE_RADIUS_RATIO,
  TILE_CORNER_RADIUS_RATIO,
} from './constants.mjs';
import { readIcoImages } from './utils/ico.mjs';
import {
  fillBlocks,
  getBlocksBox,
  getLogoTransform,
  placeBlocks,
  renderIconSvg,
} from './utils/logo.mjs';
import { getPixel, readPng } from './utils/png.mjs';

/**
 * Largest size of each icon file, in bytes: a few flat shapes, which weighed from 263 bytes to
 * 6.5 kB in December 2026. A heavier file means a photo-like or uncompressed image.
 */
const MAX_ICON_FILE_BYTES = 20_000;

/** Opacity under which a pixel counts as transparent, such as one outside a rounded corner. */
const TRANSPARENT_ALPHA_THRESHOLD = 128;

/**
 * Largest brightness of the row between the dot and the stem, as a share of the brightness of
 * each of them: darker, the gap shows between them.
 */
const MAX_GAP_BRIGHTNESS_RATIO = 0.5;

/** Wrong pixels that a failed check lists, the first ones: enough to find where they are. */
const MAX_REPORTED_PIXELS = 10;

/** Reads a file of `public/` from its absolute URL. */
const readPublicFile = url => readFileSync(join(PUBLIC_DIR, url));

/** Reads a hexadecimal CSS color, e.g. `#c8f560`, as an opaque pixel. */
const toPixel = color => {
  const [red, green, blue] = color
    .slice(1)
    .match(/../g)
    .map(channel => parseInt(channel, 16));
  return { red, green, blue, alpha: 255 };
};

/** Tells whether two pixels have the same color and opacity. */
const isSamePixel = (pixel, other) =>
  pixel.red === other.red &&
  pixel.green === other.green &&
  pixel.blue === other.blue &&
  pixel.alpha === other.alpha;

/** Brightness of a pixel, from its brightest channel. */
const getBrightness = ({ red, green, blue }) => Math.max(red, green, blue);

/** The blocks of the logo, in the colors of the theme. */
const blocks = fillBlocks({ blocks: Object.values(LOGO_BLOCKS), colors: theme.colors });

/** The background of every icon. */
const background = toPixel(theme.colors.background);

/** Places the blocks of the logo in an icon of a role, at a size, as `pnpm icons` does. */
const placeLogo = ({ role, size }) =>
  placeBlocks({
    blocks,
    transform: getLogoTransform({
      box: getBlocksBox(blocks),
      gridSize: LOGO_GRID_SIZE,
      size,
      layout: ICON_LAYOUTS[role],
    }),
  });

/** Tells whether a pixel lies entirely inside a rectangle. */
const isPixelInside = ({ x, y, block }) =>
  x >= block.x && y >= block.y && x + 1 <= block.x + block.width && y + 1 <= block.y + block.height;

/** Tells whether a pixel covers part of a rectangle: an anti-aliased edge, or its inside. */
const isPixelTouching = ({ x, y, block }) =>
  x + 1 > block.x && y + 1 > block.y && x < block.x + block.width && y < block.y + block.height;

/** Tells whether a pixel lies in a square of a corner of a tile, which its rounding shades. */
const isPixelInCorner = ({ x, y, size, radius }) => {
  const isAtSide = x < radius || x + 1 > size - radius;
  const isAtEnd = y < radius || y + 1 > size - radius;
  return isAtSide && isAtEnd;
};

/**
 * Lists the pixels of an icon that differ from the logo that its layout places: a pixel inside a
 * block of the logo has its color, a pixel that touches none has the background, and the
 * anti-aliased edges of the blocks and of the rounded corners of a tile are left out.
 */
const findWrongPixels = ({ image, role }) => {
  const size = image.width;
  const placed = placeLogo({ role, size });
  const radius = ICON_LAYOUTS[role].shape === 'tile' ? size * TILE_CORNER_RADIUS_RATIO : 0;
  const wrongPixels = [];
  for (let y = 0; y < size; y += 1) {
    for (let x = 0; x < size; x += 1) {
      const block = placed.find(candidate => isPixelInside({ x, y, block: candidate }));
      const isEdge = placed.some(candidate => isPixelTouching({ x, y, block: candidate }));
      const isSkipped = !block && (isEdge || isPixelInCorner({ x, y, size, radius }));
      const expected = block ? toPixel(block.fill) : background;
      const pixel = getPixel({ image, x, y });
      const isWrong = !isSkipped && !isSamePixel(pixel, expected);
      if (isWrong) wrongPixels.push({ x, y, pixel });
    }
  }
  return wrongPixels;
};

/** Every image that Chromium drew, with its role and its size: the PNG icons, then the ICO ones. */
const rasterImages = [
  ...Object.entries(APP_ICONS)
    .filter(([, { type }]) => type === 'image/png')
    .map(([role, { url, sizePx }]) => ({ role, url, sizePx, png: readPublicFile(url) })),
  ...readIcoImages(readPublicFile(APP_ICONS.legacyFavicon.url)).map(({ size, png }) => ({
    role: 'legacyFavicon',
    url: `${APP_ICONS.legacyFavicon.url} at ${size} px`,
    sizePx: size,
    png,
  })),
];

const pngIcons = rasterImages.filter(({ role }) => APP_ICONS[role].type === 'image/png');

// The icons are generated on demand by `pnpm icons`, which needs Chromium: these checks read the
// committed files, so an icon of APP_ICONS that is missing, of another size or that no longer
// draws the logo fails here
describe('the icons of public/', () => {
  it.each(Object.entries(APP_ICONS).map(([role, { url }]) => ({ role, url })))(
    'hold the $role icon, $url',
    ({ url }) => {
      expect(url).toMatch(/^\/[\w-]+\.(png|svg|ico)$/);
      expect(statSync(join(PUBLIC_DIR, url)).isFile()).toBe(true);
    },
  );

  it.each(pngIcons)('draw the $role icon as a PNG of $sizePx px', ({ png, sizePx }) => {
    const { width, height } = readPng(png);

    expect({ width, height }).toEqual({ width: sizePx, height: sizePx });
  });

  it('draw the favicon as the rectangles of the logo, which need no font nor any other file', () => {
    const svg = readPublicFile(APP_ICONS.favicon.url).toString('utf-8');

    expect(FAVICON_SIZE).toBe(LOGO_GRID_SIZE);
    expect(svg).toBe(
      renderIconSvg({
        blocks,
        gridSize: LOGO_GRID_SIZE,
        size: FAVICON_SIZE,
        layout: ICON_LAYOUTS.favicon,
        cornerRadiusRatio: TILE_CORNER_RADIUS_RATIO,
        background: theme.colors.background,
      }),
    );
    expect(svg).not.toMatch(/<text|<path|<image|href=|url\(/);
  });

  it.each(rasterImages)('draw the logo in every pixel of $url', ({ png, role }) => {
    expect(findWrongPixels({ image: readPng(png), role }).slice(0, MAX_REPORTED_PIXELS)).toEqual(
      [],
    );
  });

  it.each(rasterImages)('draw the dot of the logo lit, in lime, in $url', ({ png, role }) => {
    const image = readPng(png);
    const [dot] = placeLogo({ role, size: image.width });
    const center = {
      x: Math.floor(dot.x + dot.width / 2),
      y: Math.floor(dot.y + dot.height / 2),
    };

    expect(getPixel({ image, ...center })).toEqual(toPixel('#c8f560'));
  });

  it.each(rasterImages.filter(({ role }) => ICON_LAYOUTS[role].shape === 'tile'))(
    'leave the corners of the tile of $url transparent',
    ({ png }) => {
      const image = readPng(png);

      expect(getPixel({ image, x: 0, y: 0 }).alpha).toBeLessThan(TRANSPARENT_ALPHA_THRESHOLD);
    },
  );

  it.each(rasterImages.filter(({ role }) => ICON_LAYOUTS[role].shape === 'square'))(
    'fill $url to its corners, which the system rounds',
    ({ png }) => {
      expect(getPixel({ image: readPng(png), x: 0, y: 0 })).toEqual(background);
    },
  );

  it('keep the dot apart from the stem at 16 px, the size of a tab', () => {
    const { png } = rasterImages.find(
      ({ role, sizePx }) => role === 'legacyFavicon' && sizePx === 16,
    );
    const image = readPng(png);
    const [dot, stem] = placeLogo({ role: 'legacyFavicon', size: 16 });
    const x = Math.floor(dot.x + dot.width / 2);
    const brightnessAt = y => getBrightness(getPixel({ image, x, y: Math.floor(y) }));
    const gapBrightness = brightnessAt((dot.y + dot.height + stem.y) / 2);

    expect(gapBrightness).toBeLessThanOrEqual(
      MAX_GAP_BRIGHTNESS_RATIO * brightnessAt(dot.y + dot.height / 2),
    );
    expect(gapBrightness).toBeLessThanOrEqual(
      MAX_GAP_BRIGHTNESS_RATIO * brightnessAt(stem.y + stem.height / 2),
    );
  });

  it('keep the whole logo of the maskable icon in its safe zone', () => {
    const image = readPng(readPublicFile(APP_ICONS.maskable.url));
    const center = image.width / 2;
    const safeZoneRadius = MASKABLE_SAFE_ZONE_RADIUS_RATIO * image.width;
    const pixelsOutside = [];
    for (let y = 0; y < image.height; y += 1) {
      for (let x = 0; x < image.width; x += 1) {
        const isOutside = Math.hypot(x + 0.5 - center, y + 0.5 - center) > safeZoneRadius;
        if (isOutside) pixelsOutside.push(getPixel({ image, x, y }));
      }
    }

    expect(pixelsOutside.length).toBeGreaterThan(0);
    expect(
      pixelsOutside.filter(pixel => !isSamePixel(pixel, background)).slice(0, MAX_REPORTED_PIXELS),
    ).toEqual([]);
  });

  it('hold the older favicon at each size of the tabs, the size of its link included', () => {
    const images = readIcoImages(readPublicFile(APP_ICONS.legacyFavicon.url));

    expect(images.map(({ size }) => size)).toEqual(ICO_SIZES_PX);
    expect(ICO_SIZES_PX).toContain(APP_ICONS.legacyFavicon.sizePx);
    images.forEach(({ size, png }) => {
      const { width, height } = readPng(png);

      expect({ width, height }).toEqual({ width: size, height: size });
    });
  });

  it('give Chrome the icon sizes it needs to install the site as an app', () => {
    expect(pngIcons.map(({ sizePx }) => sizePx)).toEqual(expect.arrayContaining([192, 512]));
  });

  it('give iOS an Apple touch icon of the size of its home screen', () => {
    expect(APP_ICONS.appleTouch.sizePx).toBe(180);
  });

  it('stay light, as they are small images of a few shapes', () => {
    Object.values(APP_ICONS).forEach(({ url }) => {
      expect(statSync(join(PUBLIC_DIR, url)).size, url).toBeLessThan(MAX_ICON_FILE_BYTES);
    });
  });
});

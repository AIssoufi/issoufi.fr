// @vitest-environment node
import { LOGO_BLOCKS, LOGO_GRID_SIZE } from '../../../src/constants/logo.ts';
import { theme } from '../../../src/theme/theme.ts';
import { APP_ICONS } from '../../../src/utils/icons.ts';
import { ICON_LAYOUTS, MASKABLE_SAFE_ZONE_RADIUS_RATIO } from '../constants.mjs';
import {
  fillBlocks,
  formatCoordinate,
  getBlocksBox,
  getFarthestCornerDistance,
  getLogoTransform,
  placeBlocks,
  renderIconSvg,
} from './logo.mjs';

/** The logo of the site, in the colors of the theme, as `pnpm icons` draws it. */
const siteBlocks = fillBlocks({ blocks: Object.values(LOGO_BLOCKS), colors: theme.colors });

/** The box of the i on its grid. */
const siteBox = { minX: 24, minY: 11, maxX: 40, maxY: 53 };

/** Reads the rectangles that an SVG draws, the background first, with their attributes. */
const readRectangles = svg =>
  [...svg.matchAll(/<rect ([^>]*)\/>/g)].map(([, attributes]) =>
    Object.fromEntries(
      [...attributes.matchAll(/([\w-]+)="([^"]*)"/g)].map(([, name, value]) => [name, value]),
    ),
  );

describe('fillBlocks', () => {
  it('gives each block the color of the theme that it names, in the same order', () => {
    expect(siteBlocks).toEqual([
      { x: 24, y: 11, width: 16, height: 12, fill: '#c8f560' },
      { x: 24, y: 27, width: 16, height: 26, fill: '#edede8' },
    ]);
  });

  it('gives no block for a logo without blocks', () => {
    expect(fillBlocks({ blocks: [], colors: theme.colors })).toEqual([]);
  });

  it.each(['accent-missing', '', undefined])(
    'throws for the color %o, missing from the theme',
    color => {
      const blocks = [{ x: 0, y: 0, width: 1, height: 1, color }];

      expect(() => fillBlocks({ blocks, colors: theme.colors })).toThrow(/in the theme/);
    },
  );

  it('throws for a color of the theme that is not a CSS color', () => {
    const blocks = [{ x: 0, y: 0, width: 1, height: 1, color: 'accent' }];

    expect(() => fillBlocks({ blocks, colors: { accent: 42 } })).toThrow(/in the theme/);
  });
});

describe('getBlocksBox', () => {
  it('encloses every block of the logo', () => {
    expect(getBlocksBox(siteBlocks)).toEqual(siteBox);
  });

  it('encloses blocks that do not line up, a negative one included', () => {
    expect(
      getBlocksBox([
        { x: -4, y: 10, width: 6, height: 2 },
        { x: 8, y: -2, width: 1, height: 30 },
      ]),
    ).toEqual({ minX: -4, minY: -2, maxX: 9, maxY: 28 });
  });

  it('gives an empty box without blocks', () => {
    expect(getBlocksBox([])).toEqual({ minX: 0, minY: 0, maxX: 0, maxY: 0 });
  });
});

describe('getFarthestCornerDistance', () => {
  it('measures the corner of the i the farthest from the center of its grid', () => {
    expect(getFarthestCornerDistance({ box: siteBox, center: { x: 32, y: 32 } })).toBeCloseTo(
      Math.hypot(8, 21),
    );
  });

  it('takes the farthest edge on each axis, for a box off its center', () => {
    const box = { minX: 0, minY: 0, maxX: 10, maxY: 4 };

    expect(getFarthestCornerDistance({ box, center: { x: 7, y: 1 } })).toBe(Math.hypot(7, 3));
  });

  it('gives 0 for an empty box on its center', () => {
    const box = { minX: 5, minY: 5, maxX: 5, maxY: 5 };

    expect(getFarthestCornerDistance({ box, center: { x: 5, y: 5 } })).toBe(0);
  });
});

describe('getLogoTransform', () => {
  it('scales the grid to the icon, so the logo takes the same share of it', () => {
    expect(
      getLogoTransform({ box: siteBox, gridSize: 64, size: 512, layout: { shape: 'tile' } }),
    ).toEqual({ scale: 8, translateX: 0, translateY: 0 });
    expect(
      getLogoTransform({ box: siteBox, gridSize: 64, size: 16, layout: { shape: 'square' } }),
    ).toEqual({ scale: 0.25, translateX: 0, translateY: 0 });
  });

  it('keeps the size of a logo that fits in the safe zone', () => {
    const layout = { shape: 'square', safeZoneRadiusRatio: 0.4 };

    expect(getLogoTransform({ box: siteBox, gridSize: 64, size: 512, layout })).toEqual({
      scale: 8,
      translateX: 0,
      translateY: 0,
    });
  });

  it('shrinks the logo around the center of the icon until its corners reach the safe zone', () => {
    const layout = { shape: 'square', safeZoneRadiusRatio: 0.25 };
    const { scale, translateX, translateY } = getLogoTransform({
      box: siteBox,
      gridSize: 64,
      size: 512,
      layout,
    });

    expect(scale).toBeCloseTo((0.25 * 512) / Math.hypot(8, 21));
    expect(scale).toBeLessThan(8);
    // The center of the grid stays on the center of the icon
    expect(translateX + 32 * scale).toBeCloseTo(256);
    expect(translateY + 32 * scale).toBeCloseTo(256);
  });

  it('leaves the size of an empty logo, which reaches nothing, to its grid', () => {
    const box = { minX: 32, minY: 32, maxX: 32, maxY: 32 };
    const layout = { shape: 'square', safeZoneRadiusRatio: 0.4 };

    expect(getLogoTransform({ box, gridSize: 64, size: 128, layout }).scale).toBe(2);
  });

  it.each([0, -64, Number.NaN, Number.POSITIVE_INFINITY, undefined])(
    'draws nothing on the grid of size %o',
    gridSize => {
      expect(
        getLogoTransform({ box: siteBox, gridSize, size: 64, layout: { shape: 'tile' } }),
      ).toEqual({ scale: 0, translateX: 32, translateY: 32 });
    },
  );
});

describe('placeBlocks', () => {
  it('scales and moves every block into the icon, in the same order', () => {
    expect(
      placeBlocks({ blocks: siteBlocks, transform: { scale: 0.25, translateX: 1, translateY: 2 } }),
    ).toEqual([
      { x: 7, y: 4.75, width: 4, height: 3, fill: '#c8f560' },
      { x: 7, y: 8.75, width: 4, height: 6.5, fill: '#edede8' },
    ]);
  });

  it('places no block for a logo without blocks', () => {
    expect(
      placeBlocks({ blocks: [], transform: { scale: 1, translateX: 0, translateY: 0 } }),
    ).toEqual([]);
  });
});

describe('formatCoordinate', () => {
  it.each([
    [12.5, '12.5'],
    [3, '3'],
    [1.23456, '1.23'],
    [-7.899, '-7.9'],
    [-0.001, '0'],
    [-0, '0'],
  ])('writes %d as %j', (value, text) => {
    expect(formatCoordinate(value)).toBe(text);
  });
});

describe('renderIconSvg', () => {
  const render = ({ layout, size = 64 }) =>
    renderIconSvg({
      blocks: siteBlocks,
      gridSize: LOGO_GRID_SIZE,
      size,
      layout,
      cornerRadiusRatio: 0.2,
      background: '#09090b',
    });

  it('draws the i of the design on the 64 × 64 tile of the favicon, without a font', () => {
    const svg = render({ layout: { shape: 'tile' } });

    expect(svg).toBe(
      '<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 64 64">' +
        '<rect width="64" height="64" rx="12.8" fill="#09090b"/>' +
        '<rect x="24" y="11" width="16" height="12" fill="#c8f560"/>' +
        '<rect x="24" y="27" width="16" height="26" fill="#edede8"/>' +
        '</svg>\n',
    );
    expect(svg).not.toMatch(/<text|<path|font/);
  });

  it('fills a square to the edges of the icon', () => {
    expect(readRectangles(render({ layout: { shape: 'square' } }))[0].rx).toBe('0');
  });

  it('draws the logo at the size of the icon, in the same place of its grid', () => {
    const [, dot, stem] = readRectangles(render({ layout: { shape: 'tile' }, size: 16 }));

    expect(dot).toEqual({ x: '6', y: '2.75', width: '4', height: '3', fill: '#c8f560' });
    expect(stem).toEqual({ x: '6', y: '6.75', width: '4', height: '6.5', fill: '#edede8' });
  });

  it('draws only the background of a logo without blocks', () => {
    const svg = renderIconSvg({
      blocks: [],
      gridSize: LOGO_GRID_SIZE,
      size: 32,
      layout: { shape: 'tile' },
      cornerRadiusRatio: 0.2,
      background: '#09090b',
    });

    expect(readRectangles(svg)).toEqual([
      { width: '32', height: '32', rx: '6.4', fill: '#09090b' },
    ]);
  });
});

describe('ICON_LAYOUTS', () => {
  it('lays out every icon of the site', () => {
    expect(Object.keys(ICON_LAYOUTS).sort()).toEqual(Object.keys(APP_ICONS).sort());
  });

  it('keeps the whole i of the maskable icon in its safe zone, its corners at 35 % of its width', () => {
    const size = APP_ICONS.maskable.sizePx;
    const transform = getLogoTransform({
      box: getBlocksBox(siteBlocks),
      gridSize: LOGO_GRID_SIZE,
      size,
      layout: ICON_LAYOUTS.maskable,
    });
    const drawnBox = getBlocksBox(placeBlocks({ blocks: siteBlocks, transform }));
    const reach = getFarthestCornerDistance({
      box: drawnBox,
      center: { x: size / 2, y: size / 2 },
    });

    expect(ICON_LAYOUTS.maskable.safeZoneRadiusRatio).toBe(MASKABLE_SAFE_ZONE_RADIUS_RATIO);
    expect(reach).toBeLessThanOrEqual(MASKABLE_SAFE_ZONE_RADIUS_RATIO * size);
    expect(reach / size).toBeCloseTo(0.35, 2);
  });

  it('keeps the logo of every icon inside it', () => {
    Object.entries(APP_ICONS).forEach(([role, { sizePx = LOGO_GRID_SIZE }]) => {
      const transform = getLogoTransform({
        box: getBlocksBox(siteBlocks),
        gridSize: LOGO_GRID_SIZE,
        size: sizePx,
        layout: ICON_LAYOUTS[role],
      });
      const box = getBlocksBox(placeBlocks({ blocks: siteBlocks, transform }));

      expect(box.minX, role).toBeGreaterThan(0);
      expect(box.minY, role).toBeGreaterThan(0);
      expect(box.maxX, role).toBeLessThan(sizePx);
      expect(box.maxY, role).toBeLessThan(sizePx);
    });
  });
});

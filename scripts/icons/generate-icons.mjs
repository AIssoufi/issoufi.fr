// @ts-check
// Regenerates the icons of the site in public/ (`APP_ICONS` of src/utils/icons.ts): the SVG and
// ICO favicons, the Apple touch icon and the icons of the installed app, maskable one included,
// from the logo, the i of `LOGO_BLOCKS` (src/constants/logo.ts), its dot lit, in the colors of
// the theme: run `pnpm icons` after changing one of them. The logo is two rectangles, so the SVG
// favicon needs no font, and Chromium, from Playwright, saves each other icon as a PNG.
import { writeFileSync } from 'node:fs';
import { join } from 'node:path';

import { chromium } from '@playwright/test';

import { PUBLIC_DIR } from '../utils/constants.mjs';
import { loadSiteModules } from '../utils/site-modules.mjs';
import {
  FAVICON_SIZE,
  ICO_SIZES_PX,
  ICON_LAYOUTS,
  SOURCE_MODULES,
  TILE_CORNER_RADIUS_RATIO,
} from './constants.mjs';
import { toIco } from './utils/ico.mjs';
import { fillBlocks, renderIconSvg } from './utils/logo.mjs';

/** Media type of the SVG favicon, the only icon written as it is drawn. */
const SVG_MEDIA_TYPE = 'image/svg+xml';

/** Media type of the ICO favicon, which holds the logo at each of `ICO_SIZES_PX`. */
const ICO_MEDIA_TYPE = 'image/x-icon';

/**
 * An icon to draw.
 * @typedef {object} IconToDraw
 * @property {string} role - Role of the icon in `APP_ICONS`, which gives its layout.
 * @property {number} size - Width and height of the icon, in pixels.
 */

const { sources } = await loadSiteModules({ sources: SOURCE_MODULES });
const { theme } = sources.theme;
const { LOGO_BLOCKS, LOGO_GRID_SIZE } = sources.logo;

if (LOGO_GRID_SIZE !== FAVICON_SIZE) {
  throw new Error(
    `The SVG favicon (${FAVICON_SIZE}) and the grid of the logo (${LOGO_GRID_SIZE}) differ`,
  );
}
const blocks = fillBlocks({ blocks: Object.values(LOGO_BLOCKS), colors: theme.colors });

/** @type {Record<string, { url: string, type: string, sizePx?: number }>} */
const icons = sources.icons.APP_ICONS;
/**
 * Tells whether `scripts/icons/constants.mjs` lays out the icon of a role.
 * @param {string} role - Role of the icon in `APP_ICONS`.
 */
const hasLayout = role => role in ICON_LAYOUTS;
const missingLayouts = Object.keys(icons).filter(role => !hasLayout(role));
if (missingLayouts.length > 0) {
  throw new Error(`No layout in scripts/icons/constants.mjs for: ${missingLayouts.join(', ')}`);
}

/**
 * Draws an icon of a role at a size, as an SVG, in the layout of the role.
 * @param {IconToDraw} icon - Icon to draw.
 */
const drawIcon = ({ role, size }) =>
  renderIconSvg({
    blocks,
    gridSize: LOGO_GRID_SIZE,
    size,
    layout: ICON_LAYOUTS[role],
    cornerRadiusRatio: TILE_CORNER_RADIUS_RATIO,
    background: theme.colors.background,
  });

const browser = await chromium.launch();
/** @type {{ fileName: string, file: Buffer | string, dimensions: string }[]} */
const files = [];
try {
  /**
   * Draws an icon of a role at a size as a PNG: Chromium saves its SVG on a page of its size, one
   * pixel of the image per CSS pixel, transparent around the rounded corners of a tile.
   * @param {IconToDraw} icon - Icon to draw.
   */
  const renderPng = async icon => {
    const page = await browser.newPage({
      viewport: { width: icon.size, height: icon.size },
      deviceScaleFactor: 1,
    });
    await page.setContent(`<style>html,body{margin:0}svg{display:block}</style>${drawIcon(icon)}`);
    return page.screenshot({ omitBackground: true });
  };

  for (const [role, { url, type, sizePx = FAVICON_SIZE }] of Object.entries(icons)) {
    const fileName = join(PUBLIC_DIR, url);
    const dimensions = `${sizePx} × ${sizePx}`;
    if (type === SVG_MEDIA_TYPE) {
      files.push({ fileName, file: drawIcon({ role, size: sizePx }), dimensions });
    } else if (type === ICO_MEDIA_TYPE) {
      const images = [];
      for (const size of ICO_SIZES_PX) images.push({ size, png: await renderPng({ role, size }) });
      files.push({ fileName, file: toIco(images), dimensions: `${ICO_SIZES_PX.join(', ')} px` });
    } else {
      files.push({ fileName, file: await renderPng({ role, size: sizePx }), dimensions });
    }
  }
} finally {
  await browser.close();
}

// Written once every icon is drawn, so a failure leaves none of them changed
files.forEach(({ fileName, file, dimensions }) => {
  writeFileSync(fileName, file);
  console.log(`Wrote ${fileName}: ${dimensions}, ${Buffer.byteLength(file)} bytes`);
});

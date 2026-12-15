// @ts-check
// Reads the pixels of a PNG image as Chromium saves the icons, 8 bits per channel, RGB or RGB
// with opacity, not interlaced, so that the specs check what each icon draws.
import { inflateSync } from 'node:zlib';

import {
  OPAQUE_ALPHA,
  PNG_BIT_DEPTH,
  PNG_CHANNELS_BY_COLOR_TYPE,
  PNG_CHUNK_CRC_BYTES,
  PNG_CHUNK_LENGTH_BYTES,
  PNG_CHUNK_TYPE_BYTES,
  PNG_FILTERS,
  PNG_HEADER_BIT_DEPTH_OFFSET,
  PNG_HEADER_BYTES,
  PNG_HEADER_COLOR_TYPE_OFFSET,
  PNG_HEADER_HEIGHT_OFFSET,
  PNG_HEADER_INTERLACE_OFFSET,
  PNG_HEADER_WIDTH_OFFSET,
  PNG_NO_INTERLACE,
  PNG_SIGNATURE,
  RGBA_CHANNELS,
} from './constants.mjs';

/**
 * A chunk of a PNG file.
 * @typedef {object} PngChunk
 * @property {string} type - Its type, e.g. `IHDR`.
 * @property {Buffer} data - Its data, without its length, type and checksum.
 */

/**
 * Reads the chunks of a PNG file, up to its `IEND` chunk or its end. The checksums are not
 * checked: a damaged chunk shows in what it decodes to.
 * @param {Buffer} png - Content of the PNG file, after its signature.
 * @returns {PngChunk[]} The chunks, in order.
 * @throws {RangeError} For a chunk that ends past the end of the file.
 */
const readChunks = png => {
  /** @type {PngChunk[]} */
  const chunks = [];
  let offset = 0;
  while (offset < png.length) {
    const dataStart = offset + PNG_CHUNK_LENGTH_BYTES + PNG_CHUNK_TYPE_BYTES;
    const isHeaderCut = dataStart > png.length;
    if (isHeaderCut) throw new RangeError('PNG chunk header past the end');
    const length = png.readUInt32BE(offset);
    const type = png.toString('latin1', offset + PNG_CHUNK_LENGTH_BYTES, dataStart);
    const dataEnd = dataStart + length;
    if (dataEnd > png.length) throw new RangeError(`PNG chunk ${type} past the end`);

    chunks.push({ type, data: png.subarray(dataStart, dataEnd) });
    if (type === 'IEND') break;
    offset = dataEnd + PNG_CHUNK_CRC_BYTES;
  }
  return chunks;
};

/**
 * Neighbors of a byte of a row, which a filter predicts it from: the same channel of the pixel on
 * its left, above it, and above that one, 0 past the edges of the image.
 * @typedef {object} Neighbors
 * @property {number} left - Byte on the left.
 * @property {number} up - Byte above.
 * @property {number} upLeft - Byte above the one on the left.
 */

/**
 * Predicts a byte as the Paeth filter does: the neighbor closest to `left + up - upLeft`, the
 * left one first, then the one above.
 * @param {Neighbors} neighbors
 * @returns {number} The predicted byte.
 */
const predictPaeth = ({ left, up, upLeft }) => {
  const estimate = left + up - upLeft;
  const leftDistance = Math.abs(estimate - left);
  const upDistance = Math.abs(estimate - up);
  const upLeftDistance = Math.abs(estimate - upLeft);
  if (leftDistance <= upDistance && leftDistance <= upLeftDistance) return left;
  if (upDistance <= upLeftDistance) return up;
  return upLeft;
};

/** Prediction of each filter type of a row, from the neighbors of a byte. */
const PREDICTIONS = {
  [PNG_FILTERS.none]: () => 0,
  [PNG_FILTERS.sub]: (/** @type {Neighbors} */ { left }) => left,
  [PNG_FILTERS.up]: (/** @type {Neighbors} */ { up }) => up,
  [PNG_FILTERS.average]: (/** @type {Neighbors} */ { left, up }) => Math.floor((left + up) / 2),
  [PNG_FILTERS.paeth]: predictPaeth,
};

/**
 * Parameters of {@link unfilterRow}.
 * @typedef {object} UnfilterRowParams
 * @property {number} filter - Filter type of the row, its first byte.
 * @property {Uint8Array} row - Filtered bytes of the row, without its filter type.
 * @property {Uint8Array} previous - Bytes of the row above, unfiltered, zeros for the first row.
 * @property {number} bytesPerPixel - Bytes of each pixel.
 */

/**
 * Undoes the filter of a row of a PNG image: each byte adds its prediction from its neighbors,
 * modulo 256.
 * @param {UnfilterRowParams} params
 * @returns {Uint8Array} The bytes of the row.
 * @throws {RangeError} For a filter type that PNG does not define.
 */
const unfilterRow = ({ filter, row, previous, bytesPerPixel }) => {
  const predict = PREDICTIONS[filter];
  if (!predict) throw new RangeError(`Unknown PNG filter type: ${filter}`);

  const bytes = new Uint8Array(row.length);
  for (let index = 0; index < row.length; index += 1) {
    const hasLeft = index >= bytesPerPixel;
    const neighbors = {
      left: hasLeft ? bytes[index - bytesPerPixel] : 0,
      up: previous[index],
      upLeft: hasLeft ? previous[index - bytesPerPixel] : 0,
    };
    // A Uint8Array keeps the sum modulo 256
    bytes[index] = row[index] + predict(neighbors);
  }
  return bytes;
};

/**
 * An image decoded from a PNG file.
 * @typedef {object} PngImage
 * @property {number} width - Width, in pixels.
 * @property {number} height - Height, in pixels.
 * @property {Uint8Array} pixels - Red, green, blue and opacity of each pixel, from 0 to 255, row
 * after row from the top left: opaque for an image without opacity.
 */

/**
 * Decodes a PNG image as Chromium saves it: 8 bits per channel, RGB or RGB with opacity, not
 * interlaced.
 * @param {Buffer} png - Content of the PNG file.
 * @returns {PngImage} The image, with its pixels.
 * @throws {RangeError} For a file that is not a PNG image, a PNG image of another kind, or one cut
 * short.
 * @example
 * const { width, pixels } = readPng(readFileSync('public/icon-192.png'));
 * pixels.subarray(0, 4); // the color of the top left pixel, e.g. [0, 0, 0, 0]
 */
export const readPng = png => {
  const signature = png.subarray(0, PNG_SIGNATURE.length);
  if (!signature.equals(PNG_SIGNATURE)) throw new RangeError('Not a PNG file');

  const chunks = readChunks(png.subarray(PNG_SIGNATURE.length));
  const header = chunks[0];
  const hasHeader = header?.type === 'IHDR' && header.data.length === PNG_HEADER_BYTES;
  if (!hasHeader) throw new RangeError('PNG file without its IHDR header');

  const width = header.data.readUInt32BE(PNG_HEADER_WIDTH_OFFSET);
  const height = header.data.readUInt32BE(PNG_HEADER_HEIGHT_OFFSET);
  const bitDepth = header.data.readUInt8(PNG_HEADER_BIT_DEPTH_OFFSET);
  const colorType = header.data.readUInt8(PNG_HEADER_COLOR_TYPE_OFFSET);
  const interlace = header.data.readUInt8(PNG_HEADER_INTERLACE_OFFSET);
  const channels =
    PNG_CHANNELS_BY_COLOR_TYPE[/** @type {keyof typeof PNG_CHANNELS_BY_COLOR_TYPE} */ (colorType)];
  const isReadable = bitDepth === PNG_BIT_DEPTH && channels !== undefined;
  if (!isReadable) {
    throw new RangeError(`Unsupported PNG image: ${bitDepth} bits, color type ${colorType}`);
  }
  if (interlace !== PNG_NO_INTERLACE) throw new RangeError('Unsupported interlaced PNG image');

  const compressed = Buffer.concat(
    chunks.filter(({ type }) => type === 'IDAT').map(({ data }) => data),
  );
  const rows = inflateSync(compressed);
  const rowBytes = width * channels;
  // Each row starts with its filter type
  const isCut = rows.length < height * (rowBytes + 1);
  if (isCut) throw new RangeError('PNG image data shorter than its size');

  const pixels = new Uint8Array(width * height * RGBA_CHANNELS);
  // An image without opacity gets opaque pixels
  const hasOpacity = channels === RGBA_CHANNELS;
  /** @type {Uint8Array} */
  let previous = new Uint8Array(rowBytes);
  for (let y = 0; y < height; y += 1) {
    const start = y * (rowBytes + 1);
    const row = unfilterRow({
      filter: rows[start],
      row: rows.subarray(start + 1, start + 1 + rowBytes),
      previous,
      bytesPerPixel: channels,
    });
    for (let x = 0; x < width; x += 1) {
      const target = (y * width + x) * RGBA_CHANNELS;
      pixels.set(row.subarray(x * channels, (x + 1) * channels), target);
      if (!hasOpacity) pixels[target + RGBA_CHANNELS - 1] = OPAQUE_ALPHA;
    }
    previous = row;
  }
  return { width, height, pixels };
};

/**
 * Color of a pixel, each channel from 0 to 255.
 * @typedef {object} Rgba
 * @property {number} red - Red.
 * @property {number} green - Green.
 * @property {number} blue - Blue.
 * @property {number} alpha - Opacity: 0 is transparent, 255 opaque.
 */

/**
 * Parameters of {@link getPixel}.
 * @typedef {object} GetPixelParams
 * @property {PngImage} image - Image decoded by {@link readPng}.
 * @property {number} x - Column of the pixel, from 0 on the left.
 * @property {number} y - Row of the pixel, from 0 at the top.
 */

/**
 * Reads the color of a pixel of a decoded image.
 * @param {GetPixelParams} params
 * @returns {Rgba} Its color.
 * @throws {RangeError} For a pixel outside the image, or a position that is not an integer.
 * @example
 * getPixel({ image: readPng(png), x: 0, y: 0 }); // { red: 0, green: 0, blue: 0, alpha: 0 }
 */
export const getPixel = ({ image, x, y }) => {
  const isInside =
    Number.isInteger(x) &&
    Number.isInteger(y) &&
    x >= 0 &&
    y >= 0 &&
    x < image.width &&
    y < image.height;
  if (!isInside)
    throw new RangeError(`No pixel at ${x}, ${y} in a ${image.width} × ${image.height} image`);

  const offset = (y * image.width + x) * RGBA_CHANNELS;
  const [red, green, blue, alpha] = image.pixels.subarray(offset, offset + RGBA_CHANNELS);
  return { red, green, blue, alpha };
};

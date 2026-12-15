// @vitest-environment node
import { readFileSync } from 'node:fs';
import { deflateSync } from 'node:zlib';

import { PNG_SIGNATURE } from './constants.mjs';
import { getPixel, readPng } from './png.mjs';

/** Writes a chunk of a PNG file, with a zero checksum, which the reader does not check. */
const chunk = ({ type, data = Buffer.alloc(0) }) => {
  const length = Buffer.alloc(4);
  length.writeUInt32BE(data.length);
  return Buffer.concat([length, Buffer.from(type, 'latin1'), Buffer.from(data), Buffer.alloc(4)]);
};

/** Writes the IHDR chunk of a PNG file, 8 bits RGB by default. */
const headerChunk = ({ width, height, bitDepth = 8, colorType = 2, interlace = 0 }) => {
  const data = Buffer.alloc(13);
  data.writeUInt32BE(width, 0);
  data.writeUInt32BE(height, 4);
  data.writeUInt8(bitDepth, 8);
  data.writeUInt8(colorType, 9);
  data.writeUInt8(interlace, 12);
  return chunk({ type: 'IHDR', data });
};

/**
 * Writes a PNG file from its filtered rows, each one its filter type then its bytes, optionally
 * split over two IDAT chunks, or with other chunks before them.
 */
const writePng = ({ header, rows, splitData = false, extraChunks = [] }) => {
  const data = deflateSync(Buffer.from(rows.flat()));
  const half = Math.floor(data.length / 2);
  const dataChunks = splitData
    ? [
        chunk({ type: 'IDAT', data: data.subarray(0, half) }),
        chunk({ type: 'IDAT', data: data.subarray(half) }),
      ]
    : [chunk({ type: 'IDAT', data })];
  return Buffer.concat([
    PNG_SIGNATURE,
    headerChunk(header),
    ...extraChunks,
    ...dataChunks,
    chunk({ type: 'IEND' }),
  ]);
};

/** The pixels of a 2 × 2 RGB image, row by row, decoded to RGBA. */
const TWO_BY_TWO_PIXELS = [10, 20, 30, 255, 40, 50, 60, 255, 70, 80, 90, 255, 100, 110, 120, 255];

/** Its rows, as each filter type writes them: the row above is (10, 20, 30), (40, 50, 60). */
const FILTERED_ROWS = {
  none: [
    [0, 10, 20, 30, 40, 50, 60],
    [0, 70, 80, 90, 100, 110, 120],
  ],
  sub: [
    [1, 10, 20, 30, 30, 30, 30],
    [1, 70, 80, 90, 30, 30, 30],
  ],
  up: [
    [2, 10, 20, 30, 40, 50, 60],
    [2, 60, 60, 60, 60, 60, 60],
  ],
  average: [
    [3, 10, 20, 30, 35, 40, 45],
    [3, 65, 70, 75, 45, 45, 45],
  ],
  paeth: [
    [4, 10, 20, 30, 30, 30, 30],
    [4, 60, 60, 60, 30, 30, 30],
  ],
};

describe('readPng', () => {
  it.each(Object.keys(FILTERED_ROWS))('undoes the %s filter of each row', filter => {
    const image = readPng(
      writePng({ header: { width: 2, height: 2 }, rows: FILTERED_ROWS[filter] }),
    );

    expect(image.width).toBe(2);
    expect(image.height).toBe(2);
    expect([...image.pixels]).toEqual(TWO_BY_TWO_PIXELS);
  });

  it('predicts from the byte above on the left when the Paeth filter finds it closest', () => {
    // Pixels of 15, 20, then 10 and 50: the last one is predicted from 15, closest to 10 + 20 - 15
    const rows = [
      [4, 15, 15, 15, 5, 5, 5],
      [4, 251, 251, 251, 35, 35, 35],
    ];
    const { pixels } = readPng(writePng({ header: { width: 2, height: 2 }, rows }));

    expect([...pixels]).toEqual([
      15, 15, 15, 255, 20, 20, 20, 255, 10, 10, 10, 255, 50, 50, 50, 255,
    ]);
  });

  it('keeps the opacity of an RGBA image', () => {
    const { pixels } = readPng(
      writePng({ header: { width: 1, height: 1, colorType: 6 }, rows: [[0, 1, 2, 3, 4]] }),
    );

    expect([...pixels]).toEqual([1, 2, 3, 4]);
  });

  it('joins the data split over several IDAT chunks, and skips the other chunks', () => {
    const textChunk = chunk({ type: 'tEXt', data: Buffer.from('Software\0Chromium') });
    const png = writePng({
      header: { width: 2, height: 2 },
      rows: FILTERED_ROWS.paeth,
      splitData: true,
      extraChunks: [textChunk],
    });

    expect([...readPng(png).pixels]).toEqual(TWO_BY_TWO_PIXELS);
  });

  it('reads the icons that Chromium saves', () => {
    const { width, height, pixels } = readPng(readFileSync('public/icon-192.png'));

    expect({ width, height }).toEqual({ width: 192, height: 192 });
    expect(pixels).toHaveLength(192 * 192 * 4);
  });

  it.each([
    ['an empty file', Buffer.alloc(0)],
    ['a file of another format', Buffer.from('GIF89a')],
    ['a signature alone', PNG_SIGNATURE],
    ['a file cut in a chunk header', Buffer.concat([PNG_SIGNATURE, Buffer.from([0, 0, 0])])],
    [
      'a file cut in a chunk',
      // The signature, then the IHDR chunk cut in its data
      writePng({ header: { width: 2, height: 2 }, rows: FILTERED_ROWS.none }).subarray(0, 20),
    ],
    [
      'a file that starts with another chunk than its header',
      Buffer.concat([PNG_SIGNATURE, chunk({ type: 'IEND' })]),
    ],
    [
      'an image of 16 bits per channel',
      writePng({ header: { width: 1, height: 1, bitDepth: 16 }, rows: [[0, 0, 0, 0, 0, 0, 0]] }),
    ],
    [
      'an image of indexed colors',
      writePng({ header: { width: 1, height: 1, colorType: 3 }, rows: [[0, 0]] }),
    ],
    [
      'an interlaced image',
      writePng({ header: { width: 1, height: 1, interlace: 1 }, rows: [[0, 1, 2, 3]] }),
    ],
    [
      'an image shorter than its size',
      writePng({ header: { width: 2, height: 3 }, rows: FILTERED_ROWS.none }),
    ],
    [
      'a row of an unknown filter type',
      writePng({ header: { width: 1, height: 1 }, rows: [[5, 1, 2, 3]] }),
    ],
  ])('throws on %s', (_, png) => {
    expect(() => readPng(png)).toThrow(RangeError);
  });

  it('throws on image data that is not compressed', () => {
    const png = Buffer.concat([
      PNG_SIGNATURE,
      headerChunk({ width: 1, height: 1 }),
      chunk({ type: 'IDAT', data: Buffer.from([0, 1, 2, 3]) }),
      chunk({ type: 'IEND' }),
    ]);

    expect(() => readPng(png)).toThrow();
  });
});

describe('getPixel', () => {
  const image = readPng(writePng({ header: { width: 2, height: 2 }, rows: FILTERED_ROWS.none }));

  it('reads the color of a pixel by its column and row', () => {
    expect(getPixel({ image, x: 0, y: 0 })).toEqual({ red: 10, green: 20, blue: 30, alpha: 255 });
    expect(getPixel({ image, x: 1, y: 0 })).toEqual({ red: 40, green: 50, blue: 60, alpha: 255 });
    expect(getPixel({ image, x: 0, y: 1 })).toEqual({ red: 70, green: 80, blue: 90, alpha: 255 });
    expect(getPixel({ image, x: 1, y: 1 })).toEqual({
      red: 100,
      green: 110,
      blue: 120,
      alpha: 255,
    });
  });

  it.each([
    { x: -1, y: 0 },
    { x: 0, y: -1 },
    { x: 2, y: 0 },
    { x: 0, y: 2 },
    { x: 0.5, y: 0 },
    { x: Number.NaN, y: 0 },
    { x: undefined, y: 0 },
  ])('throws for the pixel at $x, $y, outside the image', ({ x, y }) => {
    expect(() => getPixel({ image, x, y })).toThrow(RangeError);
  });
});

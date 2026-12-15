import { existsSync, readFileSync, statSync } from 'node:fs';
import { join, sep } from 'node:path';

/** Folder whose files are served at the root of the site. */
const PUBLIC_DIR = 'public';

/** Text of the first bytes of every WebP file, a RIFF container. */
const RIFF_SIGNATURE = 'RIFF';
/** Text that names the format of a RIFF container holding a WebP image. */
const WEBP_SIGNATURE = 'WEBP';
/** Type of the first chunk of a lossy WebP file, without extended header. */
const LOSSY_CHUNK_TYPE = 'VP8 ';
/** Type of the first chunk of a lossless WebP file. */
const LOSSLESS_CHUNK_TYPE = 'VP8L';
/** Type of the first chunk of an extended WebP file, as with transparency or metadata. */
const EXTENDED_CHUNK_TYPE = 'VP8X';
/** Offset of the format of a RIFF container, after its signature and its size. */
const RIFF_FORMAT_OFFSET = 8;
/** Offset of the type of the first chunk of a WebP file, such as `VP8 `. */
const CHUNK_TYPE_OFFSET = 12;
/** Bytes of a signature, a format or a chunk type of a RIFF container. */
const FOUR_CC_LENGTH = 4;
/** Fewest bytes of a WebP file that hold its width and height, whatever its kind. */
const WEBP_HEADER_LENGTH = 30;
/** Offset of the width of a lossy WebP file, then of its height 2 bytes further. */
const LOSSY_WIDTH_OFFSET = 26;
/** Bytes of the width or the height of a lossy WebP file. */
const LOSSY_SIZE_LENGTH = 2;
/** Bits of the 16 of the width or height of a lossy WebP file that hold it, the others scale it. */
const LOSSY_SIZE_MASK = 0x3fff;
/** Offset of the 32 bits of a lossless WebP file that hold its width and height. */
const LOSSLESS_SIZE_OFFSET = 21;
/** Bytes of the field of a lossless WebP file that holds its width and height. */
const LOSSLESS_SIZE_LENGTH = 4;
/** Bits of the width, then of the height, in the size field of a lossless WebP file, less one. */
const LOSSLESS_SIZE_BITS = 14;
/** Offset of the width of the canvas of an extended WebP file, less one. */
const EXTENDED_WIDTH_OFFSET = 24;
/** Offset of the height of the canvas of an extended WebP file, less one. */
const EXTENDED_HEIGHT_OFFSET = 27;
/** Bytes of the width or the height of the canvas of an extended WebP file. */
const EXTENDED_SIZE_LENGTH = 3;
/** Values of a byte, the base of the numbers that a file writes on several bytes. */
const BYTE_VALUES = 256;
/** Type of the first box of an AVIF file, which names its brands. */
const FILE_TYPE_BOX = 'ftyp';
/** Brand of an AVIF image sequence: an animated AVIF image. */
const AVIF_SEQUENCE_BRAND = 'avis';
/** Type of the box of an AVIF file that holds the width and height of its images. */
const IMAGE_EXTENTS_BOX = 'ispe';
/** Offset of the type of a box of an AVIF file, after its size. */
const BOX_TYPE_OFFSET = 4;
/** Offset of the major brand of the file type box. */
const MAJOR_BRAND_OFFSET = 8;
/** Offset of the compatible brands of the file type box, after the major brand and its version. */
const COMPATIBLE_BRANDS_OFFSET = 16;
/** Offset of the width of the images from the type of their box, after its version and flags. */
const EXTENTS_WIDTH_OFFSET = 8;
/** Bytes of the size of a box, and of the width or the height of the images of an AVIF file. */
const AVIF_NUMBER_LENGTH = 4;
/** Type of the box of the track of an AVIF image sequence that gives its timescale and duration. */
const MEDIA_HEADER_BOX = 'mdhd';
/** Offset of the version of a box that has one, such as the media header box, from its type. */
const BOX_VERSION_OFFSET = 4;
/** Version of a media header box whose times take 4 bytes. */
const SHORT_TIMES_VERSION = 0;
/** Version of a media header box whose times take 8 bytes. */
const LONG_TIMES_VERSION = 1;
/** Offset of the timescale of a media header box of version 0 from its type. */
const SHORT_TIMES_TIMESCALE_OFFSET = 16;
/** Offset of the timescale of a media header box of version 1 from its type. */
const LONG_TIMES_TIMESCALE_OFFSET = 24;
/** Bytes of the duration of a media header box of version 1. */
const LONG_DURATION_LENGTH = 8;

/** Width and height of an image file, in its pixels. */
export interface ImageFileSize {
  /** Width, in pixels. */
  width: number;
  /** Height, in pixels. */
  height: number;
}

/** Parameters of the readers of the header of a WebP file. */
interface ReadBytesParams {
  /** Content of the file. */
  bytes: Uint8Array;
  /** Index of the first byte to read. */
  offset: number;
}

/** Parameters of {@link readLittleEndian} and {@link readBigEndian}. */
interface ReadNumberParams extends ReadBytesParams {
  /** Number of bytes of the number. */
  length: number;
}

/** Reads 4 bytes as text, such as the signature or a chunk type of a RIFF container. */
const readFourCc = ({ bytes, offset }: ReadBytesParams) =>
  String.fromCharCode(...bytes.subarray(offset, offset + FOUR_CC_LENGTH));

/** Reads a whole number written on `length` bytes, the lowest first, as WebP writes it. */
const readLittleEndian = ({ bytes, offset, length }: ReadNumberParams) =>
  bytes
    .subarray(offset, offset + length)
    .reduceRight((value, byte) => value * BYTE_VALUES + byte, 0);

/** Reads a whole number written on `length` bytes, the highest first, as AVIF writes it. */
const readBigEndian = ({ bytes, offset, length }: ReadNumberParams) =>
  bytes.subarray(offset, offset + length).reduce((value, byte) => value * BYTE_VALUES + byte, 0);

/** Parameters of {@link findFourCc}. */
interface FindFourCcParams extends ReadBytesParams {
  /** Text of 4 characters to find, such as the type of a box. */
  fourCc: string;
}

/** Index of the first 4 bytes from `offset` that read as a text, or -1 when none do. */
const findFourCc = ({ bytes, offset, fourCc }: FindFourCcParams) => {
  for (let index = offset; index + FOUR_CC_LENGTH <= bytes.length; index += 1) {
    if (readFourCc({ bytes, offset: index }) === fourCc) return index;
  }
  return -1;
};

/**
 * Whether a value is an array of bytes, such as a `Uint8Array` or a `Buffer`. A `Buffer` of
 * Node.js is not an instance of the `Uint8Array` of jsdom, which most tests run in, so the check
 * reads the size of its elements rather than its class.
 */
const isByteArray = (value: unknown): value is Uint8Array =>
  ArrayBuffer.isView(value) && (value as Uint8Array).BYTES_PER_ELEMENT === 1;

/** Content of an animated AVIF file, and where its boxes start after its file type box. */
interface AvifSequenceBoxes {
  /** Content of the file. */
  bytes: Uint8Array;
  /** Index of the first byte after the file type box. */
  offset: number;
}

/**
 * Finds the boxes of an animated AVIF image, an image sequence (brand `avis`), after its file
 * type box.
 *
 * @returns `null` for a value that is not an array of bytes, a file that does not start with a
 * file type box, or one whose brands name no image sequence, such as a still AVIF image.
 */
const readAvifSequenceBoxes = (bytes: unknown): AvifSequenceBoxes | null => {
  const hasFileTypeBox =
    isByteArray(bytes) &&
    bytes.length >= COMPATIBLE_BRANDS_OFFSET &&
    readFourCc({ bytes, offset: BOX_TYPE_OFFSET }) === FILE_TYPE_BOX;
  if (!hasFileTypeBox) return null;

  const fileTypeBoxSize = readBigEndian({ bytes, offset: 0, length: AVIF_NUMBER_LENGTH });
  const fileTypeBoxEnd = Math.min(fileTypeBoxSize, bytes.length);
  const brandOffsets = [MAJOR_BRAND_OFFSET];
  for (let offset = COMPATIBLE_BRANDS_OFFSET; offset < fileTypeBoxEnd; offset += FOUR_CC_LENGTH) {
    brandOffsets.push(offset);
  }
  const isImageSequence = brandOffsets.some(
    offset => readFourCc({ bytes, offset }) === AVIF_SEQUENCE_BRAND,
  );
  return isImageSequence ? { bytes, offset: fileTypeBoxEnd } : null;
};

/**
 * Whether an absolute URL such as `/chess-480.webp` names a file of `public/`, not a folder. Used
 * by the tests to check that every image or file that the site references is served.
 *
 * @param url - URL of the file, as written in the code or the data.
 * @returns `false` for a relative URL, a missing file, a folder, a path leaving `public/` or a
 * value that is not a string.
 */
export const isPublicFile = (url: unknown): boolean => {
  const isAbsoluteUrl = typeof url === 'string' && url.startsWith('/');
  if (!isAbsoluteUrl) return false;

  const filePath = join(PUBLIC_DIR, url);
  // join() resolves `..`, which could leave public/
  const isInsidePublicDir = filePath.startsWith(`${PUBLIC_DIR}${sep}`);
  return isInsidePublicDir && existsSync(filePath) && statSync(filePath).isFile();
};

/**
 * Reads the width and height of a WebP file in its header, lossy (`VP8 `), lossless (`VP8L`) or
 * extended (`VP8X`, as with transparency). Used by the tests to check that an image has the size
 * that the data or a budget gives it.
 *
 * @param bytes - Content of the file, an array of bytes such as a `Uint8Array` or a `Buffer`.
 * @returns `null` for a value that is not an array of bytes, a file shorter than a WebP header,
 * or one that is not a WebP file of these kinds.
 *
 * @example
 * readWebpSize(readFileSync('public/chess-480.webp')); // { width: 480, height: 300 }
 */
export const readWebpSize = (bytes: unknown): ImageFileSize | null => {
  const isLongEnough = isByteArray(bytes) && bytes.length >= WEBP_HEADER_LENGTH;
  if (!isLongEnough) return null;

  const isWebp =
    readFourCc({ bytes, offset: 0 }) === RIFF_SIGNATURE &&
    readFourCc({ bytes, offset: RIFF_FORMAT_OFFSET }) === WEBP_SIGNATURE;
  if (!isWebp) return null;

  switch (readFourCc({ bytes, offset: CHUNK_TYPE_OFFSET })) {
    case LOSSY_CHUNK_TYPE: {
      const readSize = (offset: number) =>
        readLittleEndian({ bytes, offset, length: LOSSY_SIZE_LENGTH }) & LOSSY_SIZE_MASK;
      return {
        width: readSize(LOSSY_WIDTH_OFFSET),
        height: readSize(LOSSY_WIDTH_OFFSET + LOSSY_SIZE_LENGTH),
      };
    }
    case LOSSLESS_CHUNK_TYPE: {
      const sizeField = readLittleEndian({
        bytes,
        offset: LOSSLESS_SIZE_OFFSET,
        length: LOSSLESS_SIZE_LENGTH,
      });
      const sizeMask = 2 ** LOSSLESS_SIZE_BITS - 1;
      return {
        width: (sizeField & sizeMask) + 1,
        height: (Math.floor(sizeField / 2 ** LOSSLESS_SIZE_BITS) & sizeMask) + 1,
      };
    }
    case EXTENDED_CHUNK_TYPE: {
      const readSize = (offset: number) =>
        readLittleEndian({ bytes, offset, length: EXTENDED_SIZE_LENGTH }) + 1;
      return { width: readSize(EXTENDED_WIDTH_OFFSET), height: readSize(EXTENDED_HEIGHT_OFFSET) };
    }
    default:
      return null;
  }
};

/**
 * Reads the width and height of an animated AVIF image, an image sequence (brand `avis`), in its
 * header: the first `ispe` box after its file type box. Used by the tests to check that a project
 * animation moves and has the ratio of its screenshot.
 *
 * @param bytes - Content of the file, an array of bytes such as a `Uint8Array` or a `Buffer`.
 * @returns `null` for a value that is not an array of bytes, a file that does not start with a
 * file type box, one whose brands name no image sequence, such as a still AVIF image, or one
 * without a whole `ispe` box.
 *
 * @example
 * readAvifSequenceSize(readFileSync('public/calculator.avif')); // { width: 960, height: 600 }
 */
export const readAvifSequenceSize = (bytes: unknown): ImageFileSize | null => {
  const sequence = readAvifSequenceBoxes(bytes);
  if (!sequence) return null;

  const { bytes: content, offset: boxesStart } = sequence;
  const extentsIndex = findFourCc({
    bytes: content,
    offset: boxesStart,
    fourCc: IMAGE_EXTENTS_BOX,
  });
  const widthOffset = extentsIndex + EXTENTS_WIDTH_OFFSET;
  const heightOffset = widthOffset + AVIF_NUMBER_LENGTH;
  const hasWholeExtents = extentsIndex >= 0 && heightOffset + AVIF_NUMBER_LENGTH <= content.length;
  if (!hasWholeExtents) return null;

  return {
    width: readBigEndian({ bytes: content, offset: widthOffset, length: AVIF_NUMBER_LENGTH }),
    height: readBigEndian({ bytes: content, offset: heightOffset, length: AVIF_NUMBER_LENGTH }),
  };
};

/**
 * Reads how long one loop of an animated AVIF image, an image sequence (brand `avis`), lasts:
 * the duration of its track over its timescale, in its first media header box (`mdhd`, version 0
 * or 1). Its movie header box cannot tell it: an image that repeats forever gives its movie an
 * unknown duration. Used by the tests to check that a project animation lasts 6 to 15 seconds.
 *
 * @param bytes - Content of the file, an array of bytes such as a `Uint8Array` or a `Buffer`.
 * @returns The seconds of one loop, or `null` for what {@link readAvifSequenceSize} reads no
 * size from, a sequence without a whole media header box, one of another version, or one whose
 * timescale is 0.
 *
 * @example
 * readAvifSequenceSeconds(readFileSync('public/pedalboards.avif')); // 12.8
 */
export const readAvifSequenceSeconds = (bytes: unknown): number | null => {
  const sequence = readAvifSequenceBoxes(bytes);
  if (!sequence) return null;

  const { bytes: content, offset: boxesStart } = sequence;
  const headerIndex = findFourCc({ bytes: content, offset: boxesStart, fourCc: MEDIA_HEADER_BOX });
  if (headerIndex < 0) return null;

  const version = content[headerIndex + BOX_VERSION_OFFSET];
  const hasLongTimes = version === LONG_TIMES_VERSION;
  const isKnownVersion = hasLongTimes || version === SHORT_TIMES_VERSION;
  if (!isKnownVersion) return null;

  const timescaleOffset =
    headerIndex + (hasLongTimes ? LONG_TIMES_TIMESCALE_OFFSET : SHORT_TIMES_TIMESCALE_OFFSET);
  const durationOffset = timescaleOffset + AVIF_NUMBER_LENGTH;
  const durationLength = hasLongTimes ? LONG_DURATION_LENGTH : AVIF_NUMBER_LENGTH;
  const hasWholeHeader = durationOffset + durationLength <= content.length;
  if (!hasWholeHeader) return null;

  const timescale = readBigEndian({
    bytes: content,
    offset: timescaleOffset,
    length: AVIF_NUMBER_LENGTH,
  });
  const hasTimescale = timescale > 0;
  if (!hasTimescale) return null;

  const duration = readBigEndian({
    bytes: content,
    offset: durationOffset,
    length: durationLength,
  });
  return duration / timescale;
};

/**
 * Reads the width and height of an animated AVIF image of `public/`, named by its absolute URL,
 * such as `/calculator.avif`, as {@link readAvifSequenceSize} does.
 *
 * @param url - URL of the image, as written in the code or the data.
 * @returns `null` when the URL names no file of `public/` (see {@link isPublicFile}), or a file
 * that is not an animated AVIF image.
 */
export const readPublicAvifSequenceSize = (url: unknown): ImageFileSize | null => {
  const isPublicUrl = typeof url === 'string' && isPublicFile(url);
  return isPublicUrl ? readAvifSequenceSize(readFileSync(join(PUBLIC_DIR, url))) : null;
};

/**
 * Reads how long one loop of an animated AVIF image of `public/` lasts, in seconds, named by its
 * absolute URL, such as `/pedalboards.avif`, as {@link readAvifSequenceSeconds} does.
 *
 * @param url - URL of the image, as written in the code or the data.
 * @returns `null` when the URL names no file of `public/` (see {@link isPublicFile}), or a file
 * that is not an animated AVIF image with a whole media header box.
 */
export const readPublicAvifSequenceSeconds = (url: unknown): number | null => {
  const isPublicUrl = typeof url === 'string' && isPublicFile(url);
  return isPublicUrl ? readAvifSequenceSeconds(readFileSync(join(PUBLIC_DIR, url))) : null;
};

/**
 * Reads the width and height of a WebP image of `public/`, named by its absolute URL, such as
 * `/chess-480.webp`, as {@link readWebpSize} does.
 *
 * @param url - URL of the image, as written in the code or the data.
 * @returns `null` when the URL names no file of `public/` (see {@link isPublicFile}), or a file
 * that is not a WebP image.
 */
export const readPublicWebpSize = (url: unknown): ImageFileSize | null => {
  const isPublicUrl = typeof url === 'string' && isPublicFile(url);
  return isPublicUrl ? readWebpSize(readFileSync(join(PUBLIC_DIR, url))) : null;
};

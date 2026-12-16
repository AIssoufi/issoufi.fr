// @ts-check
// Constants of the binary formats that the helpers of `pnpm icons` read and write: the ICO file of
// the favicon, and the PNG images that Chromium saves (https://www.w3.org/TR/png-3/), which the
// specs read back.

/** First bytes of every PNG file: its signature. */
export const PNG_SIGNATURE = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);

/** Size of the length of a chunk of a PNG file, before its type, in bytes. */
export const PNG_CHUNK_LENGTH_BYTES = 4;

/** Size of the type of a chunk of a PNG file, such as `IHDR`, in bytes. */
export const PNG_CHUNK_TYPE_BYTES = 4;

/** Size of the checksum after the data of a chunk of a PNG file, in bytes. */
export const PNG_CHUNK_CRC_BYTES = 4;

/** Size of the data of the `IHDR` chunk of a PNG file, its header, in bytes. */
export const PNG_HEADER_BYTES = 13;

/** Offset of the width of the image in the header of a PNG file, in bytes. */
export const PNG_HEADER_WIDTH_OFFSET = 0;

/** Offset of the height of the image in the header of a PNG file, in bytes. */
export const PNG_HEADER_HEIGHT_OFFSET = 4;

/** Offset of the bits per channel in the header of a PNG file, in bytes. */
export const PNG_HEADER_BIT_DEPTH_OFFSET = 8;

/** Offset of the color type in the header of a PNG file, in bytes. */
export const PNG_HEADER_COLOR_TYPE_OFFSET = 9;

/** Offset of the interlace method in the header of a PNG file, in bytes. */
export const PNG_HEADER_INTERLACE_OFFSET = 12;

/** Bits per channel of the PNG images that the reader reads, those Chromium saves. */
export const PNG_BIT_DEPTH = 8;

/** Interlace method of a PNG image whose rows follow one another. */
export const PNG_NO_INTERLACE = 0;

/** Channels of each pixel by color type of a PNG image: 2 for RGB, 6 for RGB with opacity. */
export const PNG_CHANNELS_BY_COLOR_TYPE = { 2: 3, 6: 4 };

/** Filter type of each row of a PNG image, the first byte of the row. */
export const PNG_FILTERS = { none: 0, sub: 1, up: 2, average: 3, paeth: 4 };

/** Channels of a decoded pixel: red, green, blue and opacity. */
export const RGBA_CHANNELS = 4;

/** Opacity of a pixel that hides what lies under it. */
export const OPAQUE_ALPHA = 255;

/** Size of the header of an ICO file, in bytes: a reserved word, its type and its image count. */
export const ICO_HEADER_BYTES = 6;

/** Offset of the type in the header of an ICO file, in bytes. */
export const ICO_TYPE_OFFSET = 2;

/** Offset of the image count in the header of an ICO file, in bytes. */
export const ICO_IMAGE_COUNT_OFFSET = 4;

/** Size of the directory entry of each image of an ICO file, in bytes. */
export const ICO_ENTRY_BYTES = 16;

/** Offset of the width of the image in a directory entry of an ICO file, in bytes. */
export const ICO_ENTRY_WIDTH_OFFSET = 0;

/** Offset of the height of the image in a directory entry of an ICO file, in bytes. */
export const ICO_ENTRY_HEIGHT_OFFSET = 1;

/** Offset of the color planes of the image in a directory entry of an ICO file, in bytes. */
export const ICO_ENTRY_PLANES_OFFSET = 4;

/** Offset of the bits per pixel of the image in a directory entry of an ICO file, in bytes. */
export const ICO_ENTRY_BITS_PER_PIXEL_OFFSET = 6;

/** Offset of the length of the image in a directory entry of an ICO file, in bytes. */
export const ICO_ENTRY_LENGTH_OFFSET = 8;

/** Offset of the position of the image in the file in its directory entry, in bytes. */
export const ICO_ENTRY_IMAGE_OFFSET = 12;

/** Type of an ICO file in its header, as opposed to a cursor. */
export const ICON_RESOURCE_TYPE = 1;

/** Color planes of a PNG image, as its directory entry in an ICO file states them. */
export const COLOR_PLANES = 1;

/** Bits per pixel of a 32-bit PNG image, as its directory entry in an ICO file states them. */
export const BITS_PER_PIXEL = 32;

/** Largest width and height of an image of an ICO file, which its entry writes as 0. */
export const MAX_ICO_IMAGE_SIZE_PX = 256;

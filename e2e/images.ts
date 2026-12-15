/** Width and height of an image file, in its pixels, or of the box that shows it, in CSS pixels. */
export interface ImageSize {
  /** Width, a number greater than zero for a size that can be measured. */
  width: number;
  /** Height, a number greater than zero for a size that can be measured. */
  height: number;
}

/** Tells whether a value is a finite number greater than zero, as a measured length is. */
const isPositiveLength = (value: unknown): value is number =>
  typeof value === 'number' && Number.isFinite(value) && value > 0;

/** Tells whether a value is a size whose width and height can divide a length. */
const isMeasurableSize = (size: unknown): size is ImageSize => {
  const isObject = typeof size === 'object' && size !== null;
  if (!isObject) return false;

  const { width, height } = size as Partial<ImageSize>;
  return isPositiveLength(width) && isPositiveLength(height);
};

/** Parameters of {@link getImageEnlargement}. */
interface GetImageEnlargementParams {
  /** Box of the `img`, in CSS pixels, which `object-fit: cover` fills with the image. */
  box?: ImageSize | null;
  /** Size of the file that the `img` shows, in its own pixels. */
  file?: ImageSize | null;
  /**
   * Device pixels per CSS pixel of the screen, 2 on a 2x screen.
   * @default 1
   */
  deviceScaleFactor?: number;
}

/**
 * Computes how many device pixels each pixel of a file takes on the screen once `object-fit:
 * cover` fills a box with it: scaled until it covers both the width and the height of the box,
 * then by the density of the screen. Above 1, the screen enlarges the image, which then looks
 * blurred; at most 1, it shows each pixel of the file in one device pixel or less.
 *
 * @returns `NaN` when the box, the file or the scale is not made of numbers greater than zero.
 *
 * @example
 * // A 16:10 file 720 px wide in a box of 325 × 220, on a 2x screen: its height sets the scale
 * getImageEnlargement({
 *   box: { width: 325, height: 220 },
 *   file: { width: 720, height: 450 },
 *   deviceScaleFactor: 2,
 * }); // 0.978
 */
export const getImageEnlargement = ({
  box,
  file,
  deviceScaleFactor = 1,
}: GetImageEnlargementParams = {}): number => {
  const canMeasure =
    isMeasurableSize(box) && isMeasurableSize(file) && isPositiveLength(deviceScaleFactor);
  if (!canMeasure) return Number.NaN;

  const coverScale = Math.max(box.width / file.width, box.height / file.height);
  return coverScale * deviceScaleFactor;
};

/** Bytes of each pixel in the data of an image: red, green, blue and alpha. */
const RGBA_BYTES_PER_PIXEL = 4;

/** Bytes of a pixel that hold its color: red, green and blue, alpha left out. */
const COLOR_CHANNEL_COUNT = 3;

/** Tells whether a value holds the bytes of an image, as an array or a typed array does. */
const isPixelData = (value: unknown): value is ArrayLike<number> => {
  const isObject = typeof value === 'object' && value !== null;
  return isObject && typeof (value as Partial<ArrayLike<number>>).length === 'number';
};

/** Parameters of {@link getDifferingPixelShare}. */
interface GetDifferingPixelShareParams {
  /** Pixels of an image, 4 bytes each: red, green, blue and alpha, as `ImageData` holds them. */
  expected?: ArrayLike<number> | null;
  /** Pixels of the image compared with it, of the same size. */
  actual?: ArrayLike<number> | null;
  /**
   * Largest difference of a color channel, from 0 to 255, at which a pixel still counts as the
   * same: enough for the blur that the compression of a file adds around the edges.
   * @default 0
   */
  tolerance?: number;
}

/**
 * Computes the share of the pixels of two images of the same size that differ: those where the
 * red, the green or the blue differ by more than the tolerance. Alpha is left out.
 *
 * @returns From 0, the same image, to 1, no pixel alike; `NaN` when the two images do not hold
 * the same number of whole pixels, or none, or when the tolerance is not a number.
 *
 * @example
 * // A red pixel, then a black one, against two black pixels
 * getDifferingPixelShare({
 *   expected: [255, 0, 0, 255, 0, 0, 0, 255],
 *   actual: [0, 0, 0, 255, 0, 0, 0, 255],
 *   tolerance: 24,
 * }); // 0.5
 */
export const getDifferingPixelShare = ({
  expected,
  actual,
  tolerance = 0,
}: GetDifferingPixelShareParams = {}): number => {
  const hasImages = isPixelData(expected) && isPixelData(actual);
  if (!hasImages) return Number.NaN;

  const pixelCount = expected.length / RGBA_BYTES_PER_PIXEL;
  const hasWholePixels = Number.isInteger(pixelCount) && pixelCount > 0;
  const canCompare =
    hasWholePixels && actual.length === expected.length && Number.isFinite(tolerance);
  if (!canCompare) return Number.NaN;

  let differingCount = 0;
  for (let pixel = 0; pixel < pixelCount; pixel += 1) {
    const start = pixel * RGBA_BYTES_PER_PIXEL;
    for (let channel = start; channel < start + COLOR_CHANNEL_COUNT; channel += 1) {
      const isDifferent = Math.abs((expected[channel] ?? 0) - (actual[channel] ?? 0)) > tolerance;
      if (isDifferent) {
        differingCount += 1;
        break;
      }
    }
  }
  return differingCount / pixelCount;
};

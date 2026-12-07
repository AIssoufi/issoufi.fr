import { getThumbnailSizes, halfOf, wholeOf } from './utils.ts';

/**
 * Ratio of the box of a screenshot, as CSS `aspect-ratio` writes it: the 16:10 of the screenshots,
 * which it shows whole.
 */
export const THUMBNAIL_ASPECT_RATIO = '16 / 10';

/**
 * Width at which a card draws its screenshot, the `sizes` of its `img`: the browser downloads the
 * narrowest file of its `srcset` at least this wide times the device pixels per CSS pixel. It is
 * the width of the card, which shows the screenshot whole: half of the row from the `tablet`
 * breakpoint.
 */
export const THUMBNAIL_SIZES = getThumbnailSizes(halfOf);

/** {@link THUMBNAIL_SIZES} of the featured card, as wide as the row at every width. */
export const FEATURED_THUMBNAIL_SIZES = getThumbnailSizes(wholeOf);

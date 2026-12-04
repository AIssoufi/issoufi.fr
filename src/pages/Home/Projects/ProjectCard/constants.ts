import { theme } from '../../../../theme/index.ts';

const { screens, sizes, space } = theme;

/** Width of a card where two of them share a row, less the gap between them. */
const halfOf = (rowWidth: string) => `calc((${rowWidth} - ${space['card-gap']}) / 2)`;

/**
 * Width of the sections from the `desktop` breakpoint, as the app lays them out: the page less its
 * side padding, the left column and the gap after it.
 */
const desktopRowWidth = ({ pageWidth, padding }: { pageWidth: string; padding: string }) =>
  `${pageWidth} - 2 * ${padding} - ${sizes.sidebar} - ${space['sidebar-gap']}`;

/**
 * Width at which a card draws its screenshot, the `sizes` of its `img`: the browser downloads the
 * narrowest file of its `srcset` at least this wide times the device pixels per CSS pixel. It is
 * the width of the card, which is always wider than a 16:10 screenshot that covers its 140 px
 * high box (224 px): on a phone, the page less its padding; from the `tablet` breakpoint, half of
 * it; from the `desktop` one, half of the sections, whose fluid padding comes twice, with
 * `clamp()`, then at its smallest, the larger width, for a browser that refuses `clamp()` in
 * `sizes`, which skips the first.
 */
export const THUMBNAIL_SIZES = [
  `(min-width: ${sizes.container}) ${halfOf(desktopRowWidth({ pageWidth: sizes.container, padding: space[120] }))}`,
  `(min-width: ${screens.desktop}) ${halfOf(desktopRowWidth({ pageWidth: '100vw', padding: space['page-desktop'] }))}`,
  `(min-width: ${screens.desktop}) ${halfOf(desktopRowWidth({ pageWidth: '100vw', padding: space[64] }))}`,
  `(min-width: ${screens.tablet}) ${halfOf(`100vw - 2 * ${space['page-tablet']}`)}`,
  `calc(100vw - 2 * ${space.page})`,
].join(', ');

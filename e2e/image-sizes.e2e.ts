import { expect, type Page, test } from '@playwright/test';

import projectsData from '../src/pages/Home/Projects/.data/projects.json' with { type: 'json' };
import {
  HIGH_DENSITY_SCALE,
  LIGHT_IMAGE_SCREEN_WIDTH_PX,
  MAX_FILE_TO_SHOWN_WIDTH_RATIO,
  MAX_IMAGE_ENLARGEMENT,
  MAX_THUMBNAIL_SIZES_OFFSET_PX,
  PROJECT_THUMBNAIL_SELECTOR,
  SCREEN_HEIGHT_PX,
  SHARP_IMAGE_SCREEN_WIDTHS_PX,
  THUMBNAIL_SIZES_SCREEN_WIDTHS_PX,
} from './constants.ts';
import { getImageEnlargement, type ImageSize } from './images.ts';

/** Number of thumbnails of the projects section: one per project with a screenshot. */
const THUMBNAIL_COUNT = projectsData.projects.filter(
  ({ thumbnails }) => thumbnails.length > 0,
).length;

/**
 * Tells whether an `img` has downloaded and decoded its file. Run in the page by `evaluate`, so it
 * uses nothing outside itself.
 */
const isImageLoaded = (img: HTMLImageElement) => img.complete && img.naturalWidth > 0;

/** A thumbnail of the home page once downloaded, as the browser shows it. */
interface ShownThumbnail {
  /** Path of the file that the browser picked, e.g. `/chess-960.webp`, which names the image. */
  path: string;
  /** Box that the `img` draws the image in, inside its border, in CSS pixels. */
  box: ImageSize;
  /** Width of the `img` on the screen, its border included, in CSS pixels. */
  shownWidth: number;
  /** Size of the file, in its own pixels. */
  file: ImageSize;
  /**
   * Width that the `sizes` of the `img` gives on this screen, in CSS pixels, a whole number: the
   * browser divides the natural width of an `img` by the density of the file that it picked, its
   * `w` descriptor over that width, and the files are as wide as their descriptors say.
   */
  sizesWidth: number;
  /** Width of the card that holds the thumbnail, its border included, in CSS pixels. */
  cardWidth: number;
}

/**
 * Opens the home page, brings each thumbnail into view, so that the lazy ones download, waits for
 * its file, and measures it: the size of the file is read from a separate `Image` without
 * `srcset`, since the natural size of an `img` that picked a file from its `srcset` is divided by
 * its density.
 */
const measureThumbnails = async (page: Page): Promise<ShownThumbnail[]> => {
  await page.goto('/');
  const thumbnails = page.locator(PROJECT_THUMBNAIL_SELECTOR);
  await expect(thumbnails, 'thumbnails of the projects').toHaveCount(THUMBNAIL_COUNT);
  const shownThumbnails: ShownThumbnail[] = [];
  for (const thumbnail of await thumbnails.all()) {
    await thumbnail.scrollIntoViewIfNeeded();
    await expect.poll(() => thumbnail.evaluate(isImageLoaded)).toBe(true);
    shownThumbnails.push(
      await thumbnail.evaluate(async (img: HTMLImageElement) => {
        const file = new Image();
        file.src = img.currentSrc;
        await file.decode();
        return {
          path: new URL(img.currentSrc).pathname,
          box: { width: img.clientWidth, height: img.clientHeight },
          shownWidth: img.offsetWidth,
          file: { width: file.naturalWidth, height: file.naturalHeight },
          sizesWidth: img.naturalWidth,
          cardWidth: img.closest('li')?.getBoundingClientRect().width ?? Number.NaN,
        };
      }),
    );
  }
  return shownThumbnails;
};

// Reduced motion leaves out the animations that show over the screenshots on the screen, the tilt
// of the cards and the smooth scroll, none of which changes the file that a thumbnail picks nor its
// size. With them, Playwright at times waited past the timeout of the test for a thumbnail to be
// stable before scrolling to it, 3 tests out of 320 in 20 runs, and the file ran twice as long
test.use({ reducedMotion: 'reduce' });

// jsdom downloads no image and lays nothing out: only a real browser tells which file of a
// srcset it picks for a screen, and at what size it draws it
for (const width of SHARP_IMAGE_SCREEN_WIDTHS_PX) {
  test.describe(`on a ${width} px wide ${HIGH_DENSITY_SCALE}x screen`, () => {
    test.use({
      viewport: { width, height: SCREEN_HEIGHT_PX },
      deviceScaleFactor: HIGH_DENSITY_SCALE,
    });

    test('no thumbnail of a project is enlarged', async ({ page }) => {
      for (const { path, box, file } of await measureThumbnails(page)) {
        const enlargement = getImageEnlargement({
          box,
          file,
          deviceScaleFactor: HIGH_DENSITY_SCALE,
        });
        expect
          .soft(enlargement, `device pixels per pixel of ${path}`)
          .toBeLessThanOrEqual(MAX_IMAGE_ENLARGEMENT);
      }
    });
  });
}

test.describe(`on a ${LIGHT_IMAGE_SCREEN_WIDTH_PX} px wide 1x screen`, () => {
  test.use({
    viewport: { width: LIGHT_IMAGE_SCREEN_WIDTH_PX, height: SCREEN_HEIGHT_PX },
    deviceScaleFactor: 1,
  });

  test('no thumbnail of a project downloads a file much wider than it shows', async ({ page }) => {
    for (const { path, shownWidth, file } of await measureThumbnails(page)) {
      expect
        .soft(file.width, `width of ${path}`)
        .toBeLessThanOrEqual(MAX_FILE_TO_SHOWN_WIDTH_RATIO * shownWidth);
    }
  });
});

for (const width of THUMBNAIL_SIZES_SCREEN_WIDTHS_PX) {
  test.describe(`on a ${width} px wide screen`, () => {
    test.use({ viewport: { width, height: SCREEN_HEIGHT_PX }, deviceScaleFactor: 1 });

    // Narrower, sizes would enlarge the screenshot; wider, the file would be wider than needed
    test('the sizes of each thumbnail give the width of its card', async ({ page }) => {
      for (const { path, sizesWidth, cardWidth } of await measureThumbnails(page)) {
        expect
          .soft(
            Math.abs(sizesWidth - cardWidth),
            `${sizesWidth} px for the ${cardWidth} px card of ${path}`,
          )
          .toBeLessThanOrEqual(MAX_THUMBNAIL_SIZES_OFFSET_PX);
      }
    });
  });
}

import { expect, type Locator, type Page, test } from '@playwright/test';

import { SPOTLIGHT_X_PROPERTY, SPOTLIGHT_Y_PROPERTY } from '../src/theme/constants.ts';
import {
  AWAY_FROM_CARDS_POINT,
  FIELD_AREA_HALF_SIDE_PX,
  FIELD_FAR_CORNER,
  FIELD_POINTER,
  HOME_ROUTE,
  POINTER_FIELD_SELECTOR,
  PROJECT_CARD_SELECTOR,
  SPOTLIGHT_CARD_SELECTORS,
  SPOTLIGHT_POINT,
  TILT_POINT_FRACTIONS,
} from './constants.ts';
import { waitForReactTakeover } from './loading.ts';
import { gotoRoute } from './navigation.ts';

/** Square of the background canvas to read: its center, in CSS pixels, and half its side. */
interface CanvasArea {
  selector: string;
  x: number;
  y: number;
  halfSide: number;
}

/**
 * Counts the pixels drawn on the background canvas in a square around a point: none while the
 * field shows nothing there. Runs in the browser, passed to `page.evaluate`, so it uses nothing
 * from outside its own body.
 *
 * @returns The count, or `NaN` without a canvas that can be read.
 */
const countDrawnPixels = ({ selector, x, y, halfSide }: CanvasArea) => {
  const canvas = document.querySelector<HTMLCanvasElement>(selector);
  const context = canvas?.getContext('2d');
  if (!canvas || !context || canvas.clientWidth === 0) return Number.NaN;

  const ratio = canvas.width / canvas.clientWidth;
  const left = Math.max(0, Math.round((x - halfSide) * ratio));
  const top = Math.max(0, Math.round((y - halfSide) * ratio));
  const side = Math.max(1, Math.round(2 * halfSide * ratio));
  const { data } = context.getImageData(left, top, side, side);
  let count = 0;
  // Every fourth byte is the alpha of a pixel
  for (let index = 3; index < data.length; index += 4) {
    if (data[index] > 0) count += 1;
  }
  return count;
};

/** Counts the pixels drawn around a point of the screen. */
const countPixelsAround = (page: Page, point: { x: number; y: number }) =>
  page.evaluate(countDrawnPixels, {
    selector: POINTER_FIELD_SELECTOR,
    ...point,
    halfSide: FIELD_AREA_HALF_SIDE_PX,
  });

/**
 * Depth of points of a card under its transform: the `w` that its perspective divides them by,
 * 1 on the page, below 1 for a point that comes closer to the eye.
 */
interface CardDepths {
  /** The point under the mouse. */
  hovered: number;
  /** The point opposite to it through the center of the card. */
  opposite: number;
  /** The center of the card. */
  center: number;
}

/**
 * Reads the depth of the point of a card at the given fractions of its size, of the opposite point
 * and of its center, through the matrix of its transform, whose origin is its center. Runs in the
 * browser, passed to `card.evaluate`, so it uses nothing from outside its own body.
 */
const readDepths = (card: Locator, fractions: { x: number; y: number }): Promise<CardDepths> =>
  card.evaluate((element: HTMLElement, { x, y }) => {
    const { transform } = getComputedStyle(element);
    const matrix = transform === 'none' ? new DOMMatrix() : new DOMMatrix(transform);
    const width = element.offsetWidth;
    const height = element.offsetHeight;
    const depthAt = (fractionX: number, fractionY: number) =>
      matrix.transformPoint(
        new DOMPoint(width * (fractionX - 0.5), height * (fractionY - 0.5), 0, 1),
      ).w;

    return {
      hovered: depthAt(x, y),
      opposite: depthAt(1 - x, 1 - y),
      center: depthAt(0.5, 0.5),
    };
  }, fractions);

/** Reads the transform that the styles give a card, `none` while it is flat. */
const readTransform = (card: Locator): Promise<string> =>
  card.evaluate(element => getComputedStyle(element).transform);

// jsdom draws nothing on a canvas and has no pointer: only a real browser shows what the mouse
// lights, and which pointer the media queries of the site see
test.describe('with a mouse', () => {
  test.use({ viewport: { width: 1440, height: 900 } });

  test('the background lights the dots around the mouse only, once it moves', async ({ page }) => {
    await gotoRoute({ page, route: HOME_ROUTE });
    await waitForReactTakeover(page);
    expect(await countPixelsAround(page, FIELD_POINTER), 'before the mouse moves').toBe(0);

    // The field follows the mouse once the app took the page over: move until it shows
    await expect
      .poll(async () => {
        await page.mouse.move(FIELD_POINTER.x - 10, FIELD_POINTER.y);
        await page.mouse.move(FIELD_POINTER.x, FIELD_POINTER.y);
        return countPixelsAround(page, FIELD_POINTER);
      })
      .toBeGreaterThan(0);
    expect(await countPixelsAround(page, FIELD_FAR_CORNER), 'far from the mouse').toBe(0);
  });

  test.describe('for a visitor who did not ask to reduce motion', () => {
    test.use({ reducedMotion: 'no-preference' });

    for (const selector of SPOTLIGHT_CARD_SELECTORS) {
      test(`${selector} tilts its side under the mouse towards the eye, then settles back flat`, async ({
        page,
      }) => {
        await gotoRoute({ page, route: HOME_ROUTE });
        await waitForReactTakeover(page);
        const card = page.locator(selector).first();
        await card.scrollIntoViewIfNeeded();
        const box = await card.boundingBox();
        if (!box) throw new Error(`No box for ${selector}`);
        expect(await readTransform(card), 'before the mouse comes').toBe('none');

        await page.mouse.move(
          box.x + box.width * TILT_POINT_FRACTIONS.x,
          box.y + box.height * TILT_POINT_FRACTIONS.y,
        );

        // The card rises, and the point under the mouse comes closer than the opposite one
        await expect
          .poll(async () => {
            const { hovered, opposite, center } = await readDepths(card, TILT_POINT_FRACTIONS);
            return center < 1 && hovered < opposite;
          })
          .toBe(true);

        await page.mouse.move(AWAY_FROM_CARDS_POINT.x, AWAY_FROM_CARDS_POINT.y);

        await expect.poll(() => readTransform(card)).toBe('none');
      });
    }
  });

  test.describe('with reduced motion, which shows the glow of a card at once', () => {
    test.use({ reducedMotion: 'reduce' });

    for (const selector of SPOTLIGHT_CARD_SELECTORS) {
      test(`${selector} glows around the point under the mouse, and stays flat`, async ({
        page,
      }) => {
        await gotoRoute({ page, route: HOME_ROUTE });
        await waitForReactTakeover(page);
        const card = page.locator(selector).first();
        await card.scrollIntoViewIfNeeded();
        const box = await card.boundingBox();
        if (!box) throw new Error(`No box for ${selector}`);

        await page.mouse.move(box.x + SPOTLIGHT_POINT.x, box.y + SPOTLIGHT_POINT.y);

        const readSpotlight = () =>
          card.evaluate(
            (element, properties) => ({
              x: Number.parseFloat(element.style.getPropertyValue(properties.x)),
              y: Number.parseFloat(element.style.getPropertyValue(properties.y)),
              fillOpacity: getComputedStyle(element, '::before').opacity,
              borderOpacity: getComputedStyle(element, '::after').opacity,
            }),
            { x: SPOTLIGHT_X_PROPERTY, y: SPOTLIGHT_Y_PROPERTY },
          );
        await expect.poll(readSpotlight).toMatchObject({ fillOpacity: '1', borderOpacity: '1' });
        const spotlight = await readSpotlight();
        expect(spotlight.x).toBeCloseTo(SPOTLIGHT_POINT.x, 0);
        expect(spotlight.y).toBeCloseTo(SPOTLIGHT_POINT.y, 0);
        // The glow of the border is a ring: its mask cuts out everything inside the border
        expect(
          await card.evaluate(element => getComputedStyle(element, '::after').maskComposite),
        ).toMatch(/^exclude/);
        expect(await readTransform(card), 'tilt').toBe('none');
      });
    }
  });
});

test.describe('on a touch screen', () => {
  test.use({ viewport: { width: 375, height: 667 }, hasTouch: true, isMobile: true });

  test('a tap lights nothing on the background, and tilts no card', async ({ page }) => {
    await gotoRoute({ page, route: HOME_ROUTE });
    await waitForReactTakeover(page);
    const card = page.locator(PROJECT_CARD_SELECTOR).first();

    // Its name, which is no link: a tap there leaves the page where it is
    await card.getByRole('heading').tap();

    expect(await readTransform(card), 'tilt of the tapped card').toBe('none');

    // Taps scroll nothing: the whole screen, which the canvas covers
    const viewport = page.viewportSize();
    const screenCenter = { x: (viewport?.width ?? 0) / 2, y: (viewport?.height ?? 0) / 2 };
    expect(
      await page.evaluate(countDrawnPixels, {
        selector: POINTER_FIELD_SELECTOR,
        ...screenCenter,
        halfSide: Math.max(screenCenter.x, screenCenter.y),
      }),
    ).toBe(0);
  });
});

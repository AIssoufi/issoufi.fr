import { expect, type Page, test } from '@playwright/test';

import { HOVER_POINTER_QUERY } from '../src/theme/constants.ts';
import { HOME_ROUTE, PROJECT_CARD_SELECTOR } from './constants.ts';

/** Properties that the hover styles of the cards of the site change. */
const HOVER_PROPERTIES = ['background-color', 'border-color', 'color'];

/**
 * Reads the properties that a hover style changes on an element, as the screen shows them. Runs in
 * the browser, passed to `locator.evaluate`, so it uses nothing from outside its own body.
 */
const readHoverProperties = (element: Element, properties: string[]) => {
  const style = getComputedStyle(element);
  return Object.fromEntries(
    properties.map(property => [property, style.getPropertyValue(property)]),
  );
};

/** Tells whether the main pointer of the page hovers, as the hover styles of the site ask. */
const doesPointerHover = (page: Page) =>
  page.evaluate(query => matchMedia(query).matches, HOVER_POINTER_QUERY);

/** First project card of the home page. */
const getFirstCard = (page: Page) => page.locator(PROJECT_CARD_SELECTOR).first();

// jsdom applies no media query and has no pointer: only a real browser tells which styles a tap
// or the mouse gives an element. With reduced motion, the hover style shows at once
test.use({ reducedMotion: 'reduce' });

test.describe('on a touch screen', () => {
  test.use({ viewport: { width: 375, height: 667 }, hasTouch: true, isMobile: true });

  test('a tap leaves no hover style on the card tapped', async ({ page }) => {
    await page.goto(HOME_ROUTE);
    const card = getFirstCard(page);
    const restStyle = await card.evaluate(readHoverProperties, HOVER_PROPERTIES);

    // Its name, which is no link: a tap there leaves the page where it is
    await card.getByRole('heading').tap();

    expect(await doesPointerHover(page), 'main pointer that hovers').toBe(false);
    expect(await card.evaluate(readHoverProperties, HOVER_PROPERTIES)).toEqual(restStyle);
  });
});

test.describe('with a mouse', () => {
  test.use({ viewport: { width: 1440, height: 900 } });

  test('a card takes its hover border under the pointer', async ({ page }) => {
    await page.goto(HOME_ROUTE);
    const card = getFirstCard(page);
    const restStyle = await card.evaluate(readHoverProperties, HOVER_PROPERTIES);

    await card.hover();

    expect(await doesPointerHover(page), 'main pointer that hovers').toBe(true);
    // Even an instant transition ends after the next frame: wait for the hover style
    await expect(card).not.toHaveCSS('border-color', restStyle['border-color']);
  });
});

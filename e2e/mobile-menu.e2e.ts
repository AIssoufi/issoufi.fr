import { expect, type Locator, type Page, test } from '@playwright/test';

import { HOME_SECTION_IDS } from '../src/constants/sections.ts';
import { LANGUAGES } from '../src/i18n/constants.ts';
import { en } from '../src/i18n/en.ts';
import { fr } from '../src/i18n/fr.ts';
import type { Language, Translations } from '../src/i18n/types.ts';
import { localizePath } from '../src/i18n/utils.ts';
import { waitForEndingAnimations } from './animations.ts';
import {
  HOME_ROUTE,
  MENU_OPENING_SCROLL_Y_PX,
  MIN_TARGET_SIZE_PX,
  MOBILE_LAYOUT_SCREENS,
  PAGE_SELECTOR,
  SECTION_FRAGMENT,
  SHORTER_THAN_MENU_SCREEN,
} from './constants.ts';
import { scrollDownWithGesture, type ScrollGestureSource } from './gestures.ts';
import { waitForReactTakeover } from './loading.ts';
import { gotoRoute } from './navigation.ts';
import { getPageScrollY } from './scroll.ts';
import { getScreenBox, getScreenCenter, isBoxBelow, isBoxInside } from './utils.ts';

/** Translations of each language, to find the burger button and the links of the menu. */
const TRANSLATIONS = { fr, en } satisfies Record<Language, Translations>;

/** Devices that scroll the page under the menu: the wheel of a mouse and a finger. */
const SCROLL_GESTURE_SOURCES: readonly ScrollGestureSource[] = ['mouse', 'touch'];

/**
 * Why a test that scrolls with {@link scrollDownWithGesture} runs in Chromium only: WebKit has no
 * DevTools protocol, and Playwright turns no mouse wheel in mobile WebKit.
 */
const DEVTOOLS_PROTOCOL_SKIP_REASON = 'scrolls through the DevTools protocol of Chromium';

/** Properties that mark the link of the section on screen: its text and its card. */
const CURRENT_LINK_PROPERTIES = ['color', 'background-color'] as const;

/**
 * Tells whether a browser lacks the DevTools protocol that {@link scrollDownWithGesture} needs.
 * @param browserName - Name of the browser of the test, as Playwright gives it.
 * @returns `true` in every browser but Chromium.
 */
const lacksDevToolsProtocol = (browserName: string): boolean => browserName !== 'chromium';

/** Parameters of {@link openMenu}. */
interface OpenMenuParams {
  /** Page of the test, opened on a route of the mobile layout. */
  page: Page;
  /** Texts of the language of the page. */
  translations: Translations;
}

/**
 * Opens the mobile menu with the burger button, then waits for the end of its animations, so that
 * its links are measured where they stop.
 *
 * @returns The navigation of the menu.
 */
const openMenu = async ({ page, translations }: OpenMenuParams): Promise<Locator> => {
  await page.getByRole('button', { name: translations.burgerMenu.open }).click();
  const navigation = page.getByRole('navigation', { name: translations.sections.navLabel });
  await expect(navigation).toBeVisible();
  await navigation.evaluate(waitForEndingAnimations);
  return navigation;
};

/** Parameters of {@link getMenuLinks}. */
interface GetMenuLinksParams {
  /** Navigation of the open menu. */
  navigation: Locator;
  /** Texts of the language of the page. */
  translations: Translations;
}

/** Every link of the open menu, in its order, one per section of the home page. */
const getMenuLinks = ({ navigation, translations }: GetMenuLinksParams) =>
  HOME_SECTION_IDS.map(id => {
    const name = translations.sections[id];
    return { id, name, link: navigation.getByRole('link', { name, exact: true }) };
  });

/**
 * Reads the properties that mark the link of the section on screen, as the browser draws them.
 * Runs in the browser, passed to `locator.evaluate`, so it uses nothing from outside its own body.
 */
const readLinkStyle = (element: Element, properties: readonly string[]) => {
  const style = getComputedStyle(element);
  return Object.fromEntries(
    properties.map(property => [property, style.getPropertyValue(property)]),
  );
};

/** Tells whether an element holds more than it shows, so it scrolls. Runs in the browser. */
const isScrollable = (element: Element) => element.scrollHeight > element.clientHeight;

/**
 * Point where the scroll gestures over the open menu start: the middle of the screen, which the
 * menu covers. Without a screen size, its coordinates are `NaN`, which `scrollDownWithGesture`
 * refuses, so the test fails rather than scroll elsewhere.
 */
const getGesturePoint = (page: Page) =>
  getScreenCenter(page.viewportSize()) ?? { x: Number.NaN, y: Number.NaN };

// jsdom computes no layout and scrolls nothing, so only a real browser sees a link of the menu
// out of the screen or under the burger button, or the page moving behind the menu
for (const language of LANGUAGES) {
  const translations = TRANSLATIONS[language];
  const route = localizePath({ path: HOME_ROUTE, language });

  for (const viewport of MOBILE_LAYOUT_SCREENS) {
    test.describe(`in ${language}, on a ${viewport.width} × ${viewport.height} px screen`, () => {
      test.use({ viewport });

      test('the open mobile menu shows each of its links whole, under the burger button, without scrolling', async ({
        page,
      }) => {
        await gotoRoute({ page, route });
        const navigation = await openMenu({ page, translations });
        const burgerBox = await page
          .getByRole('button', { name: translations.burgerMenu.close })
          .boundingBox();

        for (const { name, link } of getMenuLinks({ navigation, translations })) {
          const box = await link.boundingBox();
          const boxText = JSON.stringify(box);
          expect(
            isBoxInside({ box, container: getScreenBox(page.viewportSize()) }),
            `box of "${name}", whole on the screen: ${boxText}`,
          ).toBe(true);
          expect(
            isBoxBelow({ box, reference: burgerBox }),
            `box of "${name}", under the burger button ${JSON.stringify(burgerBox)}: ${boxText}`,
          ).toBe(true);
          expect(box?.height, `height of "${name}", big enough to tap`).toBeGreaterThanOrEqual(
            MIN_TARGET_SIZE_PX,
          );
        }
        expect(await navigation.evaluate(isScrollable), 'menu higher than the screen').toBe(false);
      });
    });
  }

  test.describe(`in ${language}, on a screen lower than the menu`, () => {
    test.use({ viewport: SHORTER_THAN_MENU_SCREEN });

    test('the open mobile menu scrolls to show each of its links whole', async ({ page }) => {
      await gotoRoute({ page, route });
      const navigation = await openMenu({ page, translations });
      expect(await navigation.evaluate(isScrollable), 'menu higher than the screen').toBe(true);

      // From the top of the menu, in order: centered content cut above the screen fails here
      for (const { name, link } of getMenuLinks({ navigation, translations })) {
        await link.scrollIntoViewIfNeeded();
        const box = await link.boundingBox();
        expect(
          isBoxInside({ box, container: getScreenBox(page.viewportSize()) }),
          `box of "${name}" once scrolled to, whole on the screen: ${JSON.stringify(box)}`,
        ).toBe(true);
      }
    });

    test('a wheel scroll over the open mobile menu scrolls it, but not the page', async ({
      page,
      browserName,
    }) => {
      test.skip(lacksDevToolsProtocol(browserName), DEVTOOLS_PROTOCOL_SKIP_REASON);
      await gotoRoute({ page, route });
      const navigation = await openMenu({ page, translations });
      expect(
        await navigation.evaluate(element => element.scrollTop),
        'menu opened at its top',
      ).toBe(0);

      const session = await page.context().newCDPSession(page);
      await scrollDownWithGesture({ session, ...getGesturePoint(page), source: 'mouse' });
      expect(
        await navigation.evaluate(element => element.scrollTop),
        'scroll position of the menu after a wheel scroll over it',
      ).toBeGreaterThan(0);
      expect(await page.evaluate(getPageScrollY), 'scroll position of the page behind it').toBe(0);
    });
  });
}

for (const viewport of MOBILE_LAYOUT_SCREENS) {
  test.describe(`on a ${viewport.width} × ${viewport.height} px touch screen`, () => {
    test.use({ viewport, hasTouch: true });

    test('the page behind the open mobile menu stays still, and scrolls again from there once it closes', async ({
      page,
      browserName,
    }) => {
      test.skip(lacksDevToolsProtocol(browserName), DEVTOOLS_PROTOCOL_SKIP_REASON);
      await gotoRoute({ page, route: HOME_ROUTE });
      await expect(page.locator(PAGE_SELECTOR)).toBeVisible();
      await page.evaluate(top => window.scrollTo(0, top), MENU_OPENING_SCROLL_Y_PX);
      expect(await page.evaluate(getPageScrollY), 'scroll position before the menu opens').toBe(
        MENU_OPENING_SCROLL_Y_PX,
      );
      const session = await page.context().newCDPSession(page);
      const center = getGesturePoint(page);

      const navigation = await openMenu({ page, translations: fr });
      for (const source of SCROLL_GESTURE_SOURCES) {
        await scrollDownWithGesture({ session, ...center, source });
        expect(
          await page.evaluate(getPageScrollY),
          `scroll position of the page after a ${source} scroll over the open menu`,
        ).toBe(MENU_OPENING_SCROLL_Y_PX);
      }

      await page.getByRole('button', { name: fr.burgerMenu.close }).click();
      await expect(navigation).toBeHidden();
      expect(await page.evaluate(getPageScrollY), 'scroll position once the menu closes').toBe(
        MENU_OPENING_SCROLL_Y_PX,
      );

      // Chrome may drop a wheel scroll that starts before it has drawn the page unlocked
      await expect(async () => {
        await scrollDownWithGesture({ session, ...center, source: 'mouse' });
        expect(
          await page.evaluate(getPageScrollY),
          'scroll position after a wheel scroll once the menu is closed',
        ).toBeGreaterThan(MENU_OPENING_SCROLL_Y_PX);
      }).toPass();
    });

    test('the burger button keeps its place above the open mobile menu, and a tap on it closes the menu', async ({
      page,
    }) => {
      await gotoRoute({ page, route: HOME_ROUTE });
      await waitForReactTakeover(page);
      const burgerBox = await page.getByRole('button', { name: fr.burgerMenu.open }).boundingBox();
      const navigation = await openMenu({ page, translations: fr });
      const burger = page.getByRole('button', { name: fr.burgerMenu.close });

      expect(await burger.boundingBox(), 'box of the burger once the menu is open').toEqual(
        burgerBox,
      );
      // A tap fails when something covers the button, as the menu would
      await burger.tap();
      await expect(navigation).toBeHidden();
      await expect(page.getByRole('button', { name: fr.burgerMenu.open })).toBeVisible();
    });

    // jsdom ignores the media queries, so only a real browser draws the link as the phone does
    test('the open mobile menu marks the link of the section on screen with its color and its card', async ({
      page,
    }) => {
      await gotoRoute({ page, route: `${HOME_ROUTE}${SECTION_FRAGMENT}` });
      await waitForReactTakeover(page);
      const navigation = await openMenu({ page, translations: fr });
      const links = getMenuLinks({ navigation, translations: fr });
      const currentId = SECTION_FRAGMENT.slice(1);
      const current = links.find(({ id }) => id === currentId);
      if (!current) throw new Error(`no link of the menu to ${SECTION_FRAGMENT}`);
      await expect(current.link).toHaveAttribute('aria-current', 'location');
      // The link may become current once the menu is open: its colors then change in a transition
      await navigation.evaluate(waitForEndingAnimations);

      const currentStyle = await current.link.evaluate(readLinkStyle, CURRENT_LINK_PROPERTIES);
      const otherLinks = links.filter(({ id }) => id !== currentId);
      for (const { name, link } of otherLinks) {
        const otherStyle = await link.evaluate(readLinkStyle, CURRENT_LINK_PROPERTIES);
        for (const property of CURRENT_LINK_PROPERTIES) {
          expect(
            currentStyle[property],
            `${property} of the current link, beside "${name}"`,
          ).not.toBe(otherStyle[property]);
        }
      }
    });
  });
}

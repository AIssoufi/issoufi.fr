import { expect, type Locator, type Page, test } from '@playwright/test';

import {
  LOGO_BLINK_COUNT,
  LOGO_BLINK_CYCLE_MS,
  LOGO_DOT_LIT_PERCENT,
  MAX_MOTION_WITHOUT_PAUSE_MS,
} from '../src/App/Sidebar/Identity/Logo/constants.ts';
import { fr } from '../src/i18n/fr.ts';
import { theme } from '../src/theme/theme.ts';
import {
  HOME_ROUTE,
  LOGO_SCREEN_WIDTHS_PX,
  MAX_ALIGNMENT_OFFSET_PX,
  SCREEN_HEIGHT_PX,
  SITE_HEADER_SELECTOR,
} from './constants.ts';
import { waitForReactTakeover } from './loading.ts';
import { getBoxCenterDistanceY } from './utils.ts';

/** Font size of the browser, in pixels, by which the `em` breakpoints of the theme are counted. */
const BROWSER_FONT_SIZE_PX = 16;

/** Width from which the logo takes its larger size: the `tablet` breakpoint, 600 px. */
const TABLET_WIDTH_PX = Number.parseFloat(theme.screens.tablet) * BROWSER_FONT_SIZE_PX;

/** Milliseconds per second, since an animation event gives its time in seconds. */
const MS_PER_SECOND = 1000;

/** Largest gap, in milliseconds, between the end of the blinks and the time they should take. */
const BLINK_END_TOLERANCE_MS = 1;

/** Share of a blink, from 0 to 1, at which the dot goes off. */
const DOT_OFF_OFFSET = LOGO_DOT_LIT_PERCENT / 100;

/** Property of `window` in which the page records the animation events of the dot of the logo. */
const DOT_EVENTS_PROPERTY = 'logoDotAnimationEvents';

/** The start or the end of the animation of the dot of the logo, as the page records it. */
interface DotAnimationEvent {
  /** `animationstart` or `animationend`. */
  type: string;
  /** Time that the animation had run when the event fired, in seconds, as the event gives it. */
  elapsedTime: number;
  /** Length of one blink, in milliseconds, as the browser runs it; read when it starts. */
  durationMs?: number;
  /** Number of blinks, as the browser runs them; read when it starts. */
  iterations?: number;
  /** Share of a blink at which each keyframe stands, and the opacity it gives the dot. */
  keyframes?: { offset: number | null; opacity: unknown }[];
}

/**
 * Records the start and the end of every animation of a block of an SVG drawing, from the first
 * script of the page, since the blinks may end before the test reads them: when it starts, what
 * the browser runs, its length, its number of iterations and its keyframes. Runs in the browser,
 * passed to `page.addInitScript`, so it uses nothing from outside its own body.
 */
const recordDotAnimationEvents = (property: string) => {
  const events: DotAnimationEvent[] = [];
  Object.assign(window, { [property]: events });
  const record = (event: AnimationEvent) => {
    const { target, type, elapsedTime } = event;
    if (!(target instanceof SVGRectElement)) return;

    const effect = target.getAnimations()[0]?.effect as KeyframeEffect | undefined;
    const isStart = type === 'animationstart';
    const timing = isStart ? effect?.getComputedTiming() : undefined;
    const keyframes = isStart ? effect?.getKeyframes() : undefined;
    events.push({
      type,
      elapsedTime,
      durationMs: timing === undefined ? undefined : Number(timing.duration),
      iterations: timing?.iterations,
      keyframes: keyframes?.map(({ offset, opacity }) => ({ offset, opacity })),
    });
  };
  document.addEventListener('animationstart', record, true);
  document.addEventListener('animationend', record, true);
};

/** Reads the animation events of the dot of the logo that the page has recorded. */
const readDotAnimationEvents = (page: Page) =>
  page.evaluate(
    property =>
      (window as unknown as Record<string, DotAnimationEvent[] | undefined>)[property] ?? [],
    DOT_EVENTS_PROPERTY,
  );

/** The logo, its dot and its stem, what shares its row and the name below, in French. */
const getHeaderParts = (page: Page) => {
  const header = page.locator(SITE_HEADER_SELECTOR);
  const location = header.getByText(fr.identity.location);
  const logo = location.locator('xpath=preceding-sibling::*[1]');
  const blocks = logo.locator('rect');
  return {
    logo,
    mark: logo.locator('svg'),
    dot: blocks.first(),
    stem: blocks.last(),
    location,
    toggle: header.getByRole('group', { name: fr.langToggle.label }),
    name: header.getByText(fr.identity.name, { exact: true }),
  };
};

/** Reads how the browser draws a color of the theme, to compare it with a computed style. */
const readColor = (page: Page, color: string) =>
  page.evaluate(value => {
    const probe = document.createElement('div');
    probe.style.color = value;
    document.body.append(probe);
    const computed = getComputedStyle(probe).color;
    probe.remove();
    return computed;
  }, color);

/** Reads the computed value of a CSS property of an element. */
const readStyle = (element: Locator, property: string) =>
  element.evaluate((node, name) => getComputedStyle(node).getPropertyValue(name), property);

/** Reads whether the dot of the logo is lit, and how many animations still run on it. */
const readDotState = (dot: Locator) =>
  dot.evaluate(node => ({
    opacity: getComputedStyle(node).opacity,
    runningAnimations: node.getAnimations().length,
  }));

/** Waits until React has rendered the page again once hydrated, two frames after it took over. */
const waitForHydratedRender = (page: Page) =>
  page.evaluate(
    () =>
      new Promise(resolve => {
        requestAnimationFrame(() => requestAnimationFrame(resolve));
      }),
  );

for (const width of LOGO_SCREEN_WIDTHS_PX) {
  test.describe(`on a ${width} px wide screen`, () => {
    test.use({ viewport: { width, height: SCREEN_HEIGHT_PX }, reducedMotion: 'reduce' });

    const sideSizePx = Number.parseFloat(
      width < TABLET_WIDTH_PX ? theme.sizes['logo-small'] : theme.sizes.logo,
    );

    test(`the logo starts the identity in a ${sideSizePx} px tile, with the colors of the design`, async ({
      page,
    }) => {
      await page.goto(HOME_ROUTE);
      const { logo, mark, dot, stem, name } = getHeaderParts(page);

      const logoBox = await logo.boundingBox();
      const markBox = await mark.boundingBox();
      const nameBox = await name.boundingBox();
      expect(logoBox?.width).toBe(sideSizePx);
      expect(logoBox?.height).toBe(sideSizePx);
      // Inside the 1 px border of the tile, on each side
      expect(markBox?.width).toBe(sideSizePx - 2);
      expect(Math.abs((logoBox?.x ?? Number.NaN) - (nameBox?.x ?? Number.NaN))).toBeLessThanOrEqual(
        MAX_ALIGNMENT_OFFSET_PX,
      );

      expect(await readStyle(logo, 'border-radius')).toBe(theme.radii.logo);
      expect(await readStyle(logo, 'border-top-width')).toBe(theme.borderWidths.thin);
      expect(await readStyle(logo, 'border-top-color')).toBe(
        await readColor(page, theme.colors.border),
      );
      expect(await readStyle(logo, 'background-color')).toBe(
        await readColor(page, theme.colors.surface),
      );
      expect(await readStyle(dot, 'fill')).toBe(
        await readColor(page, theme.colors['accent-foreground']),
      );
      expect(await readStyle(stem, 'fill')).toBe(await readColor(page, theme.colors.foreground));
      expect(await readStyle(mark, 'stroke')).toBe('none');
    });

    test('the logo, the location badge and the language toggle share one row', async ({ page }) => {
      await page.goto(HOME_ROUTE);
      const { logo, location, toggle } = getHeaderParts(page);

      const logoBox = await logo.boundingBox();
      for (const element of [location, toggle]) {
        const box = await element.boundingBox();
        expect(getBoxCenterDistanceY({ box, referenceBox: logoBox })).toBeLessThanOrEqual(
          MAX_ALIGNMENT_OFFSET_PX,
        );
        expect(box?.x).toBeGreaterThan((logoBox?.x ?? 0) + (logoBox?.width ?? 0));
      }
    });

    test('the logo is hidden from screen readers and is no control', async ({ page }) => {
      await page.goto(HOME_ROUTE);
      const { logo } = getHeaderParts(page);

      await expect(logo).toHaveAttribute('aria-hidden', 'true');
      expect(await logo.evaluate(node => node.tagName)).toBe('SPAN');
      await expect(logo.locator('a, button, [tabindex]')).toHaveCount(0);
      await expect(logo).not.toHaveAttribute('tabindex');
    });
  });
}

test.describe('without reduced motion', () => {
  const [, , desktopWidth] = LOGO_SCREEN_WIDTHS_PX;
  test.use({
    viewport: { width: desktopWidth, height: SCREEN_HEIGHT_PX },
    reducedMotion: 'no-preference',
  });

  test('the dot blinks four times once the page has loaded, then stays lit, in under 5 s', async ({
    page,
  }) => {
    await page.addInitScript(recordDotAnimationEvents, DOT_EVENTS_PROPERTY);
    await page.goto(HOME_ROUTE);
    await page.waitForFunction(
      property =>
        (window as unknown as Record<string, DotAnimationEvent[] | undefined>)[property]?.some(
          ({ type }) => type === 'animationend',
        ),
      DOT_EVENTS_PROPERTY,
    );

    const [start, end, ...others] = await readDotAnimationEvents(page);
    expect(others).toEqual([]);
    expect(start).toMatchObject({
      type: 'animationstart',
      elapsedTime: 0,
      durationMs: LOGO_BLINK_CYCLE_MS,
      iterations: LOGO_BLINK_COUNT,
      keyframes: [
        { offset: 0, opacity: '1' },
        { offset: DOT_OFF_OFFSET, opacity: '0' },
        { offset: 1, opacity: '0' },
      ],
    });
    expect(end?.type).toBe('animationend');
    const endMs = (end?.elapsedTime ?? Number.NaN) * MS_PER_SECOND;
    expect(Math.abs(endMs - LOGO_BLINK_CYCLE_MS * LOGO_BLINK_COUNT)).toBeLessThanOrEqual(
      BLINK_END_TOLERANCE_MS,
    );
    expect(endMs).toBeLessThan(MAX_MOTION_WITHOUT_PAUSE_MS);
    expect(await readDotState(getHeaderParts(page).dot)).toEqual({
      opacity: '1',
      runningAnimations: 0,
    });
  });
});

test.describe('with reduced motion', () => {
  const [phoneWidth] = LOGO_SCREEN_WIDTHS_PX;
  test.use({ viewport: { width: phoneWidth, height: SCREEN_HEIGHT_PX }, reducedMotion: 'reduce' });

  test('the dot is lit from the start and never blinks', async ({ page }) => {
    await page.addInitScript(recordDotAnimationEvents, DOT_EVENTS_PROPERTY);
    await page.goto(HOME_ROUTE);
    const { dot } = getHeaderParts(page);
    expect(await readDotState(dot)).toEqual({ opacity: '1', runningAnimations: 0 });

    await waitForReactTakeover(page);
    await waitForHydratedRender(page);

    expect(await readDotAnimationEvents(page)).toEqual([]);
    expect(await readDotState(dot)).toEqual({ opacity: '1', runningAnimations: 0 });
  });
});

// Forced colors mode, such as a contrast theme of Windows, removes the fill of the tile and keeps
// the colors of an SVG, whose light stem would vanish on a light palette
test.describe('in forced colors mode', () => {
  const [, , desktopWidth] = LOGO_SCREEN_WIDTHS_PX;
  test.use({
    viewport: { width: desktopWidth, height: SCREEN_HEIGHT_PX },
    forcedColors: 'active',
    reducedMotion: 'reduce',
  });

  test('the mark takes the text color of the palette, in a tile that keeps its border', async ({
    page,
  }) => {
    await page.goto(HOME_ROUTE);
    const { logo, dot, stem } = getHeaderParts(page);

    const textColor = await readStyle(logo, 'color');
    expect(await readStyle(dot, 'fill')).toBe(textColor);
    expect(await readStyle(stem, 'fill')).toBe(textColor);
    expect(await readStyle(logo, 'border-top-style')).toBe('solid');
    expect(await readStyle(logo, 'border-top-width')).toBe(theme.borderWidths.thin);
    expect(await readStyle(logo, 'border-top-color')).not.toBe(
      await readStyle(logo, 'background-color'),
    );
  });
});

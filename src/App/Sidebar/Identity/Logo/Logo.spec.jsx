import { render } from '@testing-library/react';
import { renderToString } from 'react-dom/server';

import { LOGO_BLOCKS, LOGO_GRID_SIZE } from '../../../../constants/logo.ts';
import { renderHydrated } from '../../../../hydrationTestUtils.tsx';
import {
  declaredStyle,
  listStyleRules,
  mediaDeclaringStyle,
  serializeCssValue,
} from '../../../../styleTestUtils.js';
import { withTheme } from '../../../../testUtils.tsx';
import { theme } from '../../../../theme/index.ts';
import {
  FORCED_COLORS_QUERY,
  FULL_MOTION_QUERY,
  REDUCED_MOTION_QUERY,
} from '../../../../theme/constants.ts';
import {
  LOGO_BLINK_COUNT,
  LOGO_BLINK_CYCLE_MS,
  LOGO_DOT_LIT_PERCENT,
  MAX_MOTION_WITHOUT_PAUSE_MS,
} from './constants.ts';
import Logo from './Logo.tsx';

const TABLET_MEDIA = `(min-width: ${theme.screens.tablet})`;

const colorOf = ({ property, name }) => serializeCssValue({ property, value: theme.colors[name] });

/** The tile, the drawing and its two blocks, the dot first, in a container of the document. */
const getParts = container => {
  const box = container.firstElementChild;
  const mark = box?.querySelector('svg');
  const [dot, stem] = mark?.querySelectorAll('rect') ?? [];
  return { box, mark, dot, stem };
};

/**
 * The keyframes of a CSS animation, by name, as `{ key, opacity }` for each step, the steps that
 * one rule lists, such as `55%, 100%`, apart.
 */
const getKeyframes = name => {
  const keyframesRule = listStyleRules()
    .map(({ rule }) => rule)
    .find(rule => rule instanceof CSSKeyframesRule && rule.name === name);
  return [...(keyframesRule?.cssRules ?? [])].flatMap(frame =>
    frame.keyText
      .split(',')
      .map(key => ({ key: key.trim(), opacity: frame.style.getPropertyValue('opacity') })),
  );
};

describe('Logo', () => {
  it('renders the logo without any props, hidden from screen readers and out of the focus order', () => {
    const { container } = render(<Logo />);

    const { box, mark } = getParts(container);
    expect(box).toHaveAttribute('aria-hidden', 'true');
    expect(box).not.toHaveAttribute('tabindex');
    expect(box.tagName).toBe('SPAN');
    expect(mark).toHaveAttribute('viewBox', `0 0 ${LOGO_GRID_SIZE} ${LOGO_GRID_SIZE}`);
    expect(container.querySelector('a, button')).not.toBeInTheDocument();
  });

  it('passes its class name to its tile', () => {
    const { container } = render(<Logo className="placed" />);

    expect(getParts(container).box).toHaveClass('placed');
  });

  it('draws the dot then the stem of the i from the blocks of the logo, with no tile behind them', () => {
    const { container } = render(<Logo />);

    const { mark, dot, stem } = getParts(container);
    expect(mark.children).toHaveLength(2);
    for (const [rect, block] of [
      [dot, LOGO_BLOCKS.dot],
      [stem, LOGO_BLOCKS.stem],
    ]) {
      expect(rect).toHaveAttribute('x', String(block.x));
      expect(rect).toHaveAttribute('y', String(block.y));
      expect(rect).toHaveAttribute('width', String(block.width));
      expect(rect).toHaveAttribute('height', String(block.height));
    }
  });

  it('fills the dot in the lime accent and the stem in the main text color, with no outline', () => {
    const { container } = render(<Logo />);

    const { mark, dot, stem } = getParts(container);
    expect(LOGO_BLOCKS.dot.color).toBe('accent-foreground');
    expect(LOGO_BLOCKS.stem.color).toBe('foreground');
    expect(declaredStyle({ element: dot, property: 'fill' })).toBe(
      colorOf({ property: 'fill', name: LOGO_BLOCKS.dot.color }),
    );
    expect(declaredStyle({ element: stem, property: 'fill' })).toBe(
      colorOf({ property: 'fill', name: LOGO_BLOCKS.stem.color }),
    );
    expect(declaredStyle({ element: mark, property: 'stroke' })).toBe('none');
  });

  it('fills both blocks in the text color of the palette in forced colors mode', () => {
    const { container } = render(<Logo />);

    const { dot, stem } = getParts(container);
    for (const block of [dot, stem]) {
      expect(declaredStyle({ element: block, property: 'fill', media: FORCED_COLORS_QUERY })).toBe(
        'currentcolor',
      );
    }
  });

  it('draws a 36 px tile on a phone and a 40 px one from the tablet layout, which the mark fills', () => {
    const { container } = render(<Logo />);

    const { box, mark } = getParts(container);
    for (const property of ['width', 'height']) {
      expect(declaredStyle({ element: box, property })).toBe('36px');
      expect(declaredStyle({ element: box, property, media: TABLET_MEDIA })).toBe('40px');
      expect(declaredStyle({ element: mark, property })).toBe('100%');
    }
    expect(declaredStyle({ element: box, property: 'flex-shrink' })).toBe('0');
  });

  it('draws the tile like the location badge, with a 10 px radius', () => {
    const { container } = render(<Logo />);

    const { box } = getParts(container);
    expect(declaredStyle({ element: box, property: 'border-radius' })).toBe('10px');
    expect(declaredStyle({ element: box, property: 'background-color' })).toBe(
      colorOf({ property: 'background-color', name: 'surface' }),
    );
    expect(declaredStyle({ element: box, property: 'border' })).toBe(
      serializeCssValue({ property: 'border', value: theme.borders.card }),
    );
  });

  it('blinks the dot four times, without a fade, once the page runs, then leaves it lit', () => {
    const { container } = render(<Logo />);

    const { dot, stem } = getParts(container);
    const readAnimation = property =>
      declaredStyle({ element: dot, property, media: FULL_MOTION_QUERY });
    expect(readAnimation('animation-duration')).toBe(`${LOGO_BLINK_CYCLE_MS}ms`);
    expect(readAnimation('animation-iteration-count')).toBe(String(LOGO_BLINK_COUNT));
    expect(readAnimation('animation-timing-function')).toBe(
      serializeCssValue({
        property: 'animation-timing-function',
        value: theme.timingFunctions.jump,
      }),
    );
    // The animation ends on the style of the dot, lit, rather than on its last keyframe
    expect(readAnimation('animation-fill-mode')).not.toMatch(/forwards|both/);
    expect(getKeyframes(readAnimation('animation-name'))).toEqual([
      { key: '0%', opacity: '1' },
      { key: `${LOGO_DOT_LIT_PERCENT}%`, opacity: '0' },
      { key: '100%', opacity: '0' },
    ]);
    expect(mediaDeclaringStyle({ element: stem, property: 'animation-name' })).toEqual([]);
  });

  it('never blinks for a visitor who asked to reduce motion', () => {
    const { container } = render(<Logo />);

    const { dot } = getParts(container);
    expect(mediaDeclaringStyle({ element: dot, property: 'animation-name' })).toEqual([
      FULL_MOTION_QUERY,
    ]);
    expect(
      declaredStyle({ element: dot, property: 'animation-name', media: REDUCED_MOTION_QUERY }),
    ).toBe('');
  });

  it('moves for less than the 5 s after which a motion needs a control to stop it', () => {
    expect(LOGO_BLINK_CYCLE_MS * LOGO_BLINK_COUNT).toBeLessThan(MAX_MOTION_WITHOUT_PAUSE_MS);
  });

  it('keeps the dot still in the page the build renders, then blinks it once hydrated', () => {
    const ThemeWrapper = withTheme();
    const buildContainer = document.createElement('div');
    buildContainer.innerHTML = renderToString(
      <ThemeWrapper>
        <Logo />
      </ThemeWrapper>,
    );
    const buildDot = getParts(buildContainer).dot;
    expect(mediaDeclaringStyle({ element: buildDot, property: 'animation-name' })).toEqual([]);

    // Hydrated without a mismatch, which would fail the test
    const { container } = renderHydrated(<Logo />);

    const { dot } = getParts(container);
    expect(mediaDeclaringStyle({ element: dot, property: 'animation-name' })).toEqual([
      FULL_MOTION_QUERY,
    ]);
  });
});

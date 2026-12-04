import { render } from '@testing-library/react';

import { declaredStyle } from '../../styleTestUtils.js';
import {
  FORCED_COLORS_QUERY,
  HOVER_POINTER_QUERY,
  REDUCED_MOTION_QUERY,
} from '../../theme/constants.ts';
import { theme } from '../../theme/index.ts';
import { createFakeCanvasContext } from './canvasTestUtils.ts';
import PointerField from './PointerField.tsx';

/** Replaces `window.matchMedia`, which jsdom lacks, with a stub that matches the given queries. */
const stubMatchingQueries = (matchingQueries = []) => {
  vi.stubGlobal(
    'matchMedia',
    vi.fn(query => ({
      matches: matchingQueries.includes(query),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    })),
  );
};

/** Renders the field on a fake canvas, and gives the frames it requests. */
const renderField = () => {
  const { context } = createFakeCanvasContext();
  const getContext = vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(context);
  const requestAnimationFrame = vi.fn(() => 1);
  vi.stubGlobal('requestAnimationFrame', requestAnimationFrame);
  vi.stubGlobal('cancelAnimationFrame', vi.fn());
  const { container } = render(<PointerField />);
  return { canvas: container.querySelector('canvas'), getContext, requestAnimationFrame };
};

const dispatchPointer = type => {
  window.dispatchEvent(
    new PointerEvent(type, { clientX: 200, clientY: 100, pointerType: 'mouse' }),
  );
};

describe('PointerField', () => {
  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  it('renders a canvas that screen readers skip, without any props', () => {
    const { canvas } = renderField();

    expect(canvas).toBeInTheDocument();
    expect(canvas).toHaveAttribute('aria-hidden', 'true');
  });

  it('covers the screen behind the page, and lets the pointer through', () => {
    const { canvas } = renderField();

    expect(declaredStyle({ element: canvas, property: 'position' })).toBe('fixed');
    expect(declaredStyle({ element: canvas, property: 'inset' })).toBe('0px');
    expect(declaredStyle({ element: canvas, property: 'z-index' })).toBe(
      String(theme.zIndices.behind),
    );
    expect(declaredStyle({ element: canvas, property: 'pointer-events' })).toBe('none');
  });

  it('hides in forced colors mode, which does without decorations', () => {
    const { canvas } = renderField();

    expect(
      declaredStyle({ element: canvas, property: 'display', media: FORCED_COLORS_QUERY }),
    ).toBe('none');
  });

  it('follows a pointer that hovers, such as a mouse, and sends ripples from its clicks', () => {
    stubMatchingQueries([HOVER_POINTER_QUERY]);
    const { getContext, requestAnimationFrame } = renderField();

    dispatchPointer('pointerdown');

    expect(getContext).toHaveBeenCalledWith('2d');
    expect(requestAnimationFrame).toHaveBeenCalledTimes(1);
  });

  it('stays empty on a touch screen, whose pointer hovers nothing', () => {
    stubMatchingQueries([]);
    const { getContext, requestAnimationFrame } = renderField();

    dispatchPointer('pointermove');

    expect(getContext).not.toHaveBeenCalled();
    expect(requestAnimationFrame).not.toHaveBeenCalled();
  });

  it('sends no ripple for a visitor who asked to reduce motion', () => {
    stubMatchingQueries([HOVER_POINTER_QUERY, REDUCED_MOTION_QUERY]);
    const { requestAnimationFrame } = renderField();

    dispatchPointer('pointerdown');
    expect(requestAnimationFrame).not.toHaveBeenCalled();

    dispatchPointer('pointermove');
    expect(requestAnimationFrame).toHaveBeenCalledTimes(1);
  });
});

import { useRef } from 'react';

import { useMediaQuery } from '../../hooks/useMediaQuery/index.ts';
import { HOVER_POINTER_QUERY, REDUCED_MOTION_QUERY } from '../../theme/constants.ts';
import { usePointerField } from './hooks/usePointerField/index.ts';
import { Canvas } from './PointerField.styled.ts';

/**
 * Background of the site that follows the pointer: a canvas behind the page, where a grid of dots
 * shows around the pointer only, lit in the accent at its center, bent away from it like through
 * a lens, under a soft glow that trails it; a click sends a ripple through the dots. It follows a
 * pointer that hovers, such as a mouse, and stays empty on a touch screen. For a visitor who asked
 * to reduce motion, it lights the dots under the pointer without moving them. A decoration, which
 * screen readers skip.
 */
const PointerField = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const hasHoverPointer = useMediaQuery({ query: HOVER_POINTER_QUERY });
  const isReducedMotion = useMediaQuery({ query: REDUCED_MOTION_QUERY });
  usePointerField({ canvasRef, isEnabled: hasHoverPointer, isStill: isReducedMotion });

  return (
    <Canvas
      ref={canvasRef}
      aria-hidden="true"
    />
  );
};

export default PointerField;

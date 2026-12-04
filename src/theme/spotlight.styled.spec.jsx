import styled from '@xstyled/styled-components';
import { render } from '@testing-library/react';

import { declaredStyle, mediaDeclaringStyle } from '../styleTestUtils.js';
import {
  FORCED_COLORS_QUERY,
  HOVER_POINTER_QUERY,
  SPOTLIGHT_X_PROPERTY,
  SPOTLIGHT_Y_PROPERTY,
} from './constants.ts';
import { pointerSpotlight } from './spotlight.styled.ts';
import { theme } from './theme.ts';

const LitCard = styled.div`
  ${pointerSpotlight}
`;

const renderCard = () => render(<LitCard data-testid="card" />).getByTestId('card');

describe('pointerSpotlight', () => {
  it('keeps its glows inside the element, under its content', () => {
    const card = renderCard();

    expect(declaredStyle({ element: card, property: 'position' })).toBe('relative');
    expect(declaredStyle({ element: card, property: 'isolation' })).toBe('isolate');
    for (const pseudo of ['::before', '::after']) {
      expect(declaredStyle({ element: card, property: 'position', pseudo })).toBe('absolute');
      expect(declaredStyle({ element: card, property: 'z-index', pseudo })).toBe(
        String(theme.zIndices.behind),
      );
      expect(declaredStyle({ element: card, property: 'pointer-events', pseudo })).toBe('none');
    }
  });

  it('centers its glows on the point under the pointer, the center of the element at first', () => {
    const card = renderCard();
    const center = `var(${SPOTLIGHT_X_PROPERTY}, 50%) var(${SPOTLIGHT_Y_PROPERTY}, 50%)`;

    for (const pseudo of ['::before', '::after']) {
      expect(declaredStyle({ element: card, property: 'background-image', pseudo })).toContain(
        center,
      );
    }
  });

  it('shows its glows only under a pointer that hovers the element', () => {
    const card = renderCard();

    for (const pseudo of ['::before', '::after']) {
      expect(declaredStyle({ element: card, property: 'opacity', pseudo })).toBe('0');
      expect(
        mediaDeclaringStyle({ element: card, property: 'opacity', pseudo: `:hover${pseudo}` }),
      ).toEqual([HOVER_POINTER_QUERY]);
      expect(
        declaredStyle({
          element: card,
          property: 'opacity',
          pseudo: `:hover${pseudo}`,
          media: HOVER_POINTER_QUERY,
        }),
      ).toBe('1');
    }
  });

  it('draws the glow of the border as a ring over it', () => {
    const card = renderCard();
    const borderWidth = theme.borderWidths.thin;

    expect(declaredStyle({ element: card, property: 'padding', pseudo: '::after' })).toBe(
      borderWidth,
    );
    expect(declaredStyle({ element: card, property: 'inset', pseudo: '::after' })).toContain(
      borderWidth,
    );
  });

  it('draws no glow in forced colors mode', () => {
    const card = renderCard();

    for (const pseudo of ['::before', '::after']) {
      expect(
        declaredStyle({ element: card, property: 'display', pseudo, media: FORCED_COLORS_QUERY }),
      ).toBe('none');
    }
  });
});

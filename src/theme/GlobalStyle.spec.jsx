import { screen } from '@testing-library/react';
import { styled, ThemeProvider } from 'styled-components';

import { listStyleRules, serializeCssValue, serializeSelector } from '../styleTestUtils.js';
import {
  FORCED_COLORS_QUERY,
  FULL_MOTION_QUERY,
  HOVER_POINTER_QUERY,
  REDUCED_MOTION_QUERY,
} from './constants.ts';
import { GlobalStyle } from './GlobalStyle.ts';
import { theme } from './theme.ts';

// The render of src/setupTests.ts adds the global styles already, and in styled-components 6.5 each
// mounted copy of a global style adds its own rules: Testing Library's own render keeps the global
// styles of the spec alone in the document
const { render } = await vi.importActual('@testing-library/react');

/**
 * Properties that the reduced motion rule sets, with the value it gives each one: a single
 * near-zero iteration, so a loop stops, without the delays that would hide an entrance or hold a
 * step of a transition meanwhile.
 */
const REDUCED_MOTION_VALUES = {
  'animation-duration': theme.durations.instant,
  'animation-delay': '0s',
  'animation-iteration-count': '1',
  'transition-duration': theme.durations.instant,
  'transition-delay': '0s',
};

const ContentBox = styled.div`
  box-sizing: content-box;
`;

/** Renders the global styles, with the given elements, in the theme of the app. */
const renderWithGlobalStyle = children =>
  render(
    <ThemeProvider theme={theme}>
      <GlobalStyle />
      {children}
    </ThemeProvider>,
  );

/**
 * Style rules of the document whose selector lists all the given `selectors`, written as the
 * global style writes them, outside any media query by default, or in the media query whose
 * condition is `media`.
 */
const findRulesSelecting = ({ selectors, media = '' }) => {
  const wantedSelectors = selectors.map(serializeSelector);
  return listStyleRules()
    .filter(rule => rule.media === media)
    .map(({ rule }) => rule)
    .filter(rule => {
      const ruleSelectors = rule.selectorText?.split(',').map(selector => selector.trim()) ?? [];
      return wantedSelectors.every(selector => ruleSelectors.includes(selector));
    });
};

/**
 * Style rules of the document, outside any media query, that select the element and declare its
 * box sizing. jsdom 30 leaves a rule out of the computed styles when its selector list holds a
 * pseudo-element, as `*, *::before, *::after` does, so the tests read the rules themselves until
 * it is fixed (ISF-137).
 */
const findBoxSizingRulesOf = element =>
  listStyleRules()
    .filter(({ media, rule }) => media === '' && rule instanceof CSSStyleRule)
    .map(({ rule }) => rule)
    .filter(rule => {
      const declaresBoxSizing = rule.style.getPropertyValue('box-sizing') !== '';
      return declaresBoxSizing && element.matches(rule.selectorText);
    });

describe('GlobalStyle', () => {
  it('renders without crashing', () => {
    expect(() => renderWithGlobalStyle()).not.toThrow();
  });

  it('sizes every element, however deep and whatever its tag, with border-box', () => {
    renderWithGlobalStyle(
      <section>
        <div data-testid="box">
          <img
            data-testid="image"
            alt=""
          />
          <button
            data-testid="button"
            type="button"
          />
          <input data-testid="input" />
        </div>
      </section>,
    );

    for (const testId of ['box', 'image', 'button', 'input']) {
      const boxSizings = findBoxSizingRulesOf(screen.getByTestId(testId)).map(rule =>
        rule.style.getPropertyValue('box-sizing'),
      );
      expect(boxSizings).toEqual(['border-box']);
    }
  });

  it('sizes the ::before and ::after pseudo-elements with border-box', () => {
    renderWithGlobalStyle();

    const rules = findRulesSelecting({ selectors: ['*', '*::before', '*::after'] });
    expect(rules).toHaveLength(1);
    expect(rules[0].style.getPropertyValue('box-sizing')).toBe('border-box');
  });

  it('lets a component that sets its own box sizing keep it', () => {
    renderWithGlobalStyle(<ContentBox data-testid="content-box" />);
    const [universalRule] = findRulesSelecting({ selectors: ['*'] });

    // The class of a component outweighs the universal selector, unless the latter is important
    expect(universalRule.style.getPropertyPriority('box-sizing')).toBe('');
    expect(getComputedStyle(screen.getByTestId('content-box')).boxSizing).toBe('content-box');
  });

  it('balances the lines of every heading, and keeps a paragraph from ending on a word alone', () => {
    renderWithGlobalStyle();

    const [headingRule] = findRulesSelecting({ selectors: ['h1', 'h2', 'h3', 'h4', 'h5', 'h6'] });
    const [paragraphRule] = findRulesSelecting({ selectors: ['p'] });
    expect(headingRule.style.getPropertyValue('text-wrap')).toBe('balance');
    expect(paragraphRule.style.getPropertyValue('text-wrap')).toBe('pretty');
  });

  it('draws the text of a button in the font of its parent, rather than the font of the browser', () => {
    renderWithGlobalStyle();

    const buttonRules = findRulesSelecting({ selectors: ['button'] });
    expect(buttonRules).toHaveLength(1);
    // jsdom has no style of its own for the controls: only the rule tells what a browser draws
    expect(buttonRules[0].style.getPropertyValue('font-family')).toBe('inherit');
  });

  it('scrolls smoothly to a section only for a visitor who did not ask to reduce motion', () => {
    renderWithGlobalStyle();
    const ruleDeclares = property => entry => entry.rule.style.getPropertyValue(property) !== '';

    expect(
      listStyleRules()
        .filter(ruleDeclares('scroll-behavior'))
        .map(({ media, rule }) => [media, rule.selectorText, rule.style.scrollBehavior]),
    ).toEqual([[FULL_MOTION_QUERY, 'html', 'smooth']]);
  });

  it.each(['h1', 'section'])(
    'draws no focus ring on a %s that takes the focus from a script, which no visitor activates',
    element => {
      renderWithGlobalStyle();

      const [rule] = findRulesSelecting({ selectors: [`${element}[tabindex='-1']:focus`] });
      // jsdom 31 writes `outline: none` back as `medium`, the first of its initial values
      expect(rule.style.getPropertyValue('outline-style')).toBe('none');
    },
  );

  it('shows the pointer cursor over a button, under a pointer that hovers only', () => {
    renderWithGlobalStyle();

    const [buttonRule] = findRulesSelecting({
      selectors: ['button:hover'],
      media: HOVER_POINTER_QUERY,
    });
    expect(buttonRule.style.getPropertyValue('cursor')).toBe('pointer');
  });

  // Each control lightens its own border or fill in its styles: the global style neither grows a
  // button nor colors a link, and a touch screen keeps the hover style of the last control tapped
  it('declares no other hover style, and none for a pointer that cannot hover', () => {
    renderWithGlobalStyle();
    const hoverRules = listStyleRules().filter(({ rule }) =>
      Boolean(rule.selectorText?.includes(':hover')),
    );

    expect(hoverRules.map(({ media, rule }) => [media, rule.selectorText])).toEqual([
      [HOVER_POINTER_QUERY, 'button:hover'],
    ]);
  });

  it('draws the icons in the foreground color, and in the text color in forced colors mode', () => {
    renderWithGlobalStyle();

    const iconRules = findRulesSelecting({ selectors: ['svg'] });
    const forcedIconRules = findRulesSelecting({ selectors: ['svg'], media: FORCED_COLORS_QUERY });
    expect(iconRules).toHaveLength(1);
    expect(forcedIconRules).toHaveLength(1);
    const [iconRule] = iconRules;
    const [forcedIconRule] = forcedIconRules;
    expect(iconRule.style.getPropertyValue('stroke')).toBe(
      serializeCssValue({ property: 'stroke', value: theme.colors.foreground }),
    );
    // Forced colors mode keeps the white of an SVG, which a light contrast theme would hide
    expect(forcedIconRule.style.getPropertyValue('stroke')).toBe(
      serializeCssValue({ property: 'stroke', value: 'currentColor' }),
    );
  });

  describe('with reduced motion', () => {
    it('makes every animation and transition instant, on the elements and pseudo-elements', () => {
      renderWithGlobalStyle();

      const rules = findRulesSelecting({
        selectors: ['*', '*::before', '*::after'],
        media: REDUCED_MOTION_QUERY,
      });
      expect(rules).toHaveLength(1);
      const [rule] = rules;
      for (const [property, value] of Object.entries(REDUCED_MOTION_VALUES)) {
        expect(rule.style.getPropertyValue(property), property).toBe(value);
        // The styles of a component, and the inline styles of the hooks, would win otherwise
        expect(rule.style.getPropertyPriority(property), property).toBe('important');
      }
    });

    it('leaves the animations and transitions alone without the preference', () => {
      renderWithGlobalStyle();

      const universalRules = findRulesSelecting({ selectors: ['*'] });
      const motionProperties = universalRules.flatMap(rule =>
        Object.keys(REDUCED_MOTION_VALUES).filter(
          property => rule.style.getPropertyValue(property) !== '',
        ),
      );
      expect(universalRules).not.toHaveLength(0);
      expect(motionProperties).toEqual([]);
    });
  });
});

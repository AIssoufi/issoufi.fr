import { act, fireEvent, render, screen, within } from '@testing-library/react';

import i18n from '../../../../i18n/index.ts';
import { declaredStyle, serializeCssValue, serializeSelector } from '../../../../styleTestUtils.js';
import {
  FORCED_COLORS_QUERY,
  HOVER_POINTER_QUERY,
  NO_SCRIPT_QUERY,
} from '../../../../theme/constants.ts';
import { theme } from '../../../../theme/index.ts';
import ProjectFilters from './ProjectFilters.tsx';

const PROJECTS = [
  { id: 1, designSystemUrl: 'https://storybook.issoufi.fr/', apiUrl: 'https://api.fanal.fr/' },
  { id: 2 },
  { id: 3, apiUrl: 'https://connect-four.issoufi.fr/api/v1/' },
];

/** A color of the theme as the CSSOM writes it. */
const cssColor = name => serializeCssValue({ property: 'color', value: theme.colors[name] });

/**
 * The button of a filter, by the start of its name. Like Chromium and Safari, jsdom puts a space
 * before the count, a text hidden out of the flow (ISF-590-E1): `Tout , 3 projets`.
 */
const getButton = label => screen.getByRole('button', { name: new RegExp(`^${label} , \\d`) });

/** The figure that a button shows after its name. */
const getCount = button => button.querySelector('[aria-hidden="true"]');

/** What follows the class of a button in the selectors of its pressed state. */
const PRESSED = "[aria-pressed='true']";

/** What follows the class of a button in the selectors of the figure of a pressed one. */
const pressedCountOf = button => {
  const [componentClass] = [...getCount(button).classList].filter(name => name.startsWith('sc-'));
  return `${PRESSED} .${componentClass}`;
};

describe('ProjectFilters', () => {
  afterEach(async () => {
    await act(() => i18n.changeLanguage('fr'));
  });

  it('renders the three buttons, counting no project, without props', () => {
    render(<ProjectFilters />);

    const group = screen.getByRole('group', { name: 'Filtrer les projets' });
    const buttons = within(group).getAllByRole('button');
    expect(buttons.map(button => button.textContent)).toEqual([
      'Tout, 0 projet0',
      'Design system, 0 projet0',
      'API, 0 projet0',
    ]);
    expect(getButton('Tout')).toHaveAttribute('aria-pressed', 'true');
  });

  it('names each button, then its number of projects in words, and shows the figure', () => {
    render(<ProjectFilters projects={PROJECTS} />);

    expect(getButton('Tout')).toHaveAccessibleName('Tout , 3 projets');
    expect(getButton('Design system')).toHaveAccessibleName('Design system , 1 projet');
    expect(getButton('API')).toHaveAccessibleName('API , 2 projets');
    expect(getCount(getButton('Tout'))).toHaveTextContent(/^3$/);
    expect(getCount(getButton('Design system'))).toHaveTextContent(/^1$/);
    expect(getCount(getButton('API'))).toHaveTextContent(/^2$/);
  });

  it('presses the button of the selected filter alone, and names the list it controls', () => {
    render(
      <ProjectFilters
        projects={PROJECTS}
        selected="api"
        controls="project-list"
      />,
    );

    expect(getButton('Tout')).toHaveAttribute('aria-pressed', 'false');
    expect(getButton('Design system')).toHaveAttribute('aria-pressed', 'false');
    expect(getButton('API')).toHaveAttribute('aria-pressed', 'true');
    screen.getAllByRole('button').forEach(button => {
      expect(button).toHaveAttribute('type', 'button');
      expect(button).toHaveAttribute('aria-controls', 'project-list');
    });
  });

  it('presses no button for a filter that it does not know', () => {
    render(<ProjectFilters selected="mobile" />);

    screen.getAllByRole('button').forEach(button => {
      expect(button).toHaveAttribute('aria-pressed', 'false');
    });
  });

  it('counts no project in data that is not a list', () => {
    render(<ProjectFilters projects={null} />);

    expect(getButton('Tout')).toHaveAccessibleName('Tout , 0 projet');
  });

  it('calls onSelect with the filter of the pressed button', () => {
    const onSelect = vi.fn();
    render(
      <ProjectFilters
        projects={PROJECTS}
        onSelect={onSelect}
      />,
    );

    fireEvent.click(getButton('Design system'));
    fireEvent.click(getButton('API'));
    fireEvent.click(getButton('Tout'));

    expect(onSelect.mock.calls).toEqual([['designSystem'], ['api'], ['all']]);
  });

  it('does not crash on a click without onSelect', () => {
    render(<ProjectFilters projects={PROJECTS} />);

    fireEvent.click(getButton('API'));

    expect(getButton('Tout')).toHaveAttribute('aria-pressed', 'true');
  });

  it('writes its texts in English', async () => {
    render(<ProjectFilters projects={PROJECTS} />);
    await act(() => i18n.changeLanguage('en'));

    expect(screen.getByRole('group', { name: 'Filter the projects' })).toBeInTheDocument();
    expect(getButton('All')).toHaveAccessibleName('All , 3 projects');
    expect(getButton('Design system')).toHaveAccessibleName('Design system , 1 project');
    expect(getButton('API')).toHaveAccessibleName('API , 2 projects');
  });

  it('is hidden without JavaScript, which the filters need', () => {
    render(<ProjectFilters />);
    const group = screen.getByRole('group');

    expect(declaredStyle({ element: group, property: 'display', media: NO_SCRIPT_QUERY })).toBe(
      'none',
    );
  });

  it('draws a pill of the mono font, its figure dimmer, whose border lightens under a pointer', () => {
    render(<ProjectFilters projects={PROJECTS} />);
    const button = getButton('API');

    expect(declaredStyle({ element: button, property: 'border-color' })).toBe(
      cssColor('border-control'),
    );
    expect(declaredStyle({ element: button, property: 'color' })).toBe(
      cssColor('foreground-secondary'),
    );
    expect(declaredStyle({ element: getCount(button), property: 'color' })).toBe(
      cssColor('foreground-muted'),
    );
    expect(declaredStyle({ element: button, property: 'font-family' })).toBe(
      serializeCssValue({ property: 'font-family', value: theme.fonts.mono }),
    );
    expect(declaredStyle({ element: button, property: 'font-size' })).toBe(theme.fontSizes[12]);
    expect(
      declaredStyle({
        element: button,
        property: 'border-color',
        pseudo: ':hover',
        media: HOVER_POINTER_QUERY,
      }),
    ).toBe(cssColor('border-control-hover'));
    expect(
      declaredStyle({
        element: button,
        property: 'color',
        pseudo: ':hover',
        media: HOVER_POINTER_QUERY,
      }),
    ).toBe(cssColor('foreground'));
  });

  it('fills the pressed button as the current job, its name and figure in the accent', () => {
    render(<ProjectFilters projects={PROJECTS} />);
    const button = getButton('Tout');
    const pressedStyle = property => declaredStyle({ element: button, property, pseudo: PRESSED });

    expect(pressedStyle('background-color')).toBe(cssColor('accent-surface'));
    expect(pressedStyle('border-color')).toBe(cssColor('border-current'));
    expect(pressedStyle('color')).toBe(cssColor('accent-foreground'));
    expect(
      declaredStyle({ element: button, property: 'color', pseudo: pressedCountOf(button) }),
    ).toBe(cssColor('accent-foreground'));
  });

  it('keeps the pressed button as it is under a pointer: its rule comes after the hover', () => {
    render(<ProjectFilters projects={PROJECTS} />);
    const button = getButton('Tout');
    const rules = [...document.styleSheets]
      .flatMap(sheet => [...sheet.cssRules])
      .flatMap(rule => (rule.cssRules ? [rule, ...rule.cssRules] : [rule]))
      .map(rule => rule.selectorText ?? '');
    const [buttonClass] = [...button.classList].filter(name => !name.startsWith('sc-'));
    const indexOfRule = selector => rules.indexOf(serializeSelector(selector));
    const hoverIndex = indexOfRule(`.${buttonClass}:hover`);
    const pressedIndex = indexOfRule(`.${buttonClass}${PRESSED}`);

    expect(hoverIndex).toBeGreaterThan(-1);
    expect(pressedIndex).toBeGreaterThan(hoverIndex);
  });

  it('fills the pressed button with the colors of a selection in forced colors mode', () => {
    render(<ProjectFilters projects={PROJECTS} />);

    const button = getButton('Tout');
    const pressedStyle = property =>
      declaredStyle({ element: button, property, pseudo: PRESSED, media: FORCED_COLORS_QUERY });
    const highlight = theme.colors['forced-active'];
    const highlightText = theme.colors['forced-active-text'];

    expect(pressedStyle('forced-color-adjust')).toBe('none');
    expect(pressedStyle('border-color')).toBe(
      serializeCssValue({ property: 'border-color', value: highlight }),
    );
    expect(pressedStyle('background-color')).toBe(
      serializeCssValue({ property: 'background-color', value: highlight }),
    );
    expect(pressedStyle('color')).toBe(
      serializeCssValue({ property: 'color', value: highlightText }),
    );
    expect(
      declaredStyle({
        element: button,
        property: 'color',
        pseudo: pressedCountOf(button),
        media: FORCED_COLORS_QUERY,
      }),
    ).toBe(serializeCssValue({ property: 'color', value: highlightText }));
    expect(
      declaredStyle({ element: button, property: 'background-color', media: FORCED_COLORS_QUERY }),
    ).toBe('');
  });

  it('grows the area that a finger taps, around each pill', () => {
    render(<ProjectFilters projects={PROJECTS} />);
    const button = getButton('API');

    expect(declaredStyle({ element: button, property: 'position' })).toBe('relative');
    expect(declaredStyle({ element: button, property: 'content', pseudo: '::after' })).toMatch(
      /^(''|"")$/,
    );
  });
});

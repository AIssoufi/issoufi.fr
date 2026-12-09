import { act, fireEvent, render, screen } from '@testing-library/react';

import i18n from '../../../../../../i18n/index.ts';
import {
  declaredStyle,
  listStyleRules,
  serializeCssValue,
} from '../../../../../../styleTestUtils.js';
import { HOVER_POINTER_QUERY } from '../../../../../../theme/constants.ts';
import { theme } from '../../../../../../theme/index.ts';
import PlayPauseButton from './PlayPauseButton.tsx';

/** A color of the theme as the CSSOM writes it. */
const cssColor = name => serializeCssValue({ property: 'color', value: theme.colors[name] });

/** Selectors of the rules, in a media query, whose selector list holds a selector of the button. */
const selectorsInMedia = ({ button, media }) => {
  const classes = [...button.classList].map(className => `.${className}`);
  return listStyleRules()
    .filter(entry => entry.media === media)
    .map(({ rule }) => rule.selectorText ?? '')
    .filter(selector => classes.some(className => selector.includes(className)));
};

describe('PlayPauseButton', () => {
  afterEach(async () => {
    await act(() => i18n.changeLanguage('fr'));
  });

  it('renders a button that pauses the animation without props', () => {
    render(<PlayPauseButton />);

    const button = screen.getByRole('button', { name: 'Mettre en pause l’animation' });
    expect(button).toHaveAttribute('type', 'button');
  });

  it('is named after the project, to pause its animation, then to play it again', () => {
    const { rerender } = render(<PlayPauseButton name="Fanal" />);
    expect(
      screen.getByRole('button', { name: 'Mettre en pause l’animation de Fanal' }),
    ).toBeInTheDocument();

    rerender(
      <PlayPauseButton
        name="Fanal"
        isPaused
      />,
    );

    expect(screen.getByRole('button', { name: 'Lire l’animation de Fanal' })).toBeInTheDocument();
  });

  it.each([
    ['without a name', undefined],
    ['with an empty name', ''],
    ['with a blank name', '  '],
  ])('names the animation alone %s, to pause it, then to play it again', (_, name) => {
    const { rerender } = render(<PlayPauseButton name={name} />);
    expect(screen.getByRole('button', { name: 'Mettre en pause l’animation' })).toBeInTheDocument();

    rerender(
      <PlayPauseButton
        name={name}
        isPaused
      />,
    );

    expect(screen.getByRole('button', { name: 'Lire l’animation' })).toBeInTheDocument();
  });

  it('has an English name in English, with or without a name', async () => {
    await act(() => i18n.changeLanguage('en'));
    const { rerender } = render(<PlayPauseButton name="Fanal" />);
    expect(screen.getByRole('button', { name: 'Pause the Fanal animation' })).toBeInTheDocument();

    rerender(
      <PlayPauseButton
        name="Fanal"
        isPaused
      />,
    );

    expect(screen.getByRole('button', { name: 'Play the Fanal animation' })).toBeInTheDocument();

    rerender(<PlayPauseButton />);
    expect(screen.getByRole('button', { name: 'Pause the animation' })).toBeInTheDocument();

    rerender(<PlayPauseButton isPaused />);
    expect(screen.getByRole('button', { name: 'Play the animation' })).toBeInTheDocument();
  });

  it('calls onToggle on a click', () => {
    const onToggle = vi.fn();
    render(
      <PlayPauseButton
        name="Fanal"
        onToggle={onToggle}
      />,
    );

    fireEvent.click(screen.getByRole('button'));

    expect(onToggle).toHaveBeenCalledTimes(1);
  });

  it('draws a pause icon while the animation plays, and a play icon once paused', () => {
    const { rerender } = render(<PlayPauseButton />);
    const icon = screen.getByRole('button').querySelector('svg');
    expect(icon).toHaveAttribute('aria-hidden', 'true');
    expect(icon.querySelectorAll('rect')).toHaveLength(2);
    expect(icon.querySelector('path')).toBeNull();

    rerender(<PlayPauseButton isPaused />);

    const playIcon = screen.getByRole('button').querySelector('svg');
    expect(playIcon.querySelectorAll('rect')).toHaveLength(0);
    expect(playIcon.querySelector('path')).toBeInTheDocument();
  });

  it('sits 12 px from the bottom right corner, a 32 px circle on a translucent dark fill', () => {
    render(<PlayPauseButton />);
    const button = screen.getByRole('button');

    expect(declaredStyle({ element: button, property: 'position' })).toBe('absolute');
    expect(declaredStyle({ element: button, property: 'right' })).toBe(theme.space[12]);
    expect(declaredStyle({ element: button, property: 'bottom' })).toBe(theme.space[12]);
    expect(declaredStyle({ element: button, property: 'width' })).toBe('32px');
    expect(declaredStyle({ element: button, property: 'height' })).toBe('32px');
    expect(declaredStyle({ element: button, property: 'border-radius' })).toBe('50%');
    expect(declaredStyle({ element: button, property: 'background-color' })).toBe(
      'rgba(9, 9, 11, 0.72)',
    );
    expect(declaredStyle({ element: button, property: 'border-color' })).toBe(
      cssColor('border-control'),
    );
    expect(declaredStyle({ element: button, property: 'color' })).toBe(cssColor('foreground'));
  });

  it('fills its icon with the color of its text', () => {
    render(<PlayPauseButton />);
    const button = screen.getByRole('button');

    expect(declaredStyle({ element: button, property: 'fill', pseudo: ' svg' })).toBe(
      'currentcolor',
    );
    expect(declaredStyle({ element: button, property: 'stroke', pseudo: ' svg' })).toBe('none');
    expect(declaredStyle({ element: button, property: 'width', pseudo: ' svg' })).toBe('14px');
  });

  it('catches the taps of a finger target around it', () => {
    render(<PlayPauseButton />);
    const button = screen.getByRole('button');

    expect(declaredStyle({ element: button, property: 'content', pseudo: '::after' })).not.toBe('');
    expect(declaredStyle({ element: button, property: 'position', pseudo: '::after' })).toBe(
      'absolute',
    );
  });

  it('shows at all times on a touch screen', () => {
    render(<PlayPauseButton />);
    const button = screen.getByRole('button');

    expect(declaredStyle({ element: button, property: 'opacity' })).toBe('');
  });

  it('shows under a pointer only while its card is hovered or it has the keyboard focus', () => {
    render(<PlayPauseButton />);
    const button = screen.getByRole('button');
    const media = HOVER_POINTER_QUERY;

    expect(declaredStyle({ element: button, property: 'opacity', media })).toBe('0');
    expect(
      declaredStyle({ element: button, property: 'opacity', pseudo: ':focus-visible', media }),
    ).toBe('1');
    const className = [...button.classList].find(name =>
      selectorsInMedia({ button, media }).some(selector => selector.includes(`li:hover .${name}`)),
    );
    expect(className).toBeDefined();
    expect(
      declaredStyle({ element: button, property: 'border-color', pseudo: ':hover', media }),
    ).toBe(cssColor('border-control-hover'));
  });

  it('fades in and out with a transition of the theme', () => {
    render(<PlayPauseButton />);
    const button = screen.getByRole('button');

    expect(declaredStyle({ element: button, property: 'transition-property' })).toBe(
      serializeCssValue({ property: 'transition-property', value: 'opacity, border-color' }),
    );
    expect(declaredStyle({ element: button, property: 'transition-duration' })).toBe(
      theme.durations.base,
    );
  });
});

import { act, fireEvent, render, screen } from '@testing-library/react';

import i18n from '../../../../i18n/index.ts';
import { declaredStyle, serializeCssValue } from '../../../../styleTestUtils.js';
import {
  FULL_MOTION_QUERY,
  HOVER_POINTER_QUERY,
  NO_SCRIPT_QUERY,
} from '../../../../theme/constants.ts';
import { theme } from '../../../../theme/index.ts';
import EarlierJobsToggle from './EarlierJobsToggle.tsx';

const SHOW_NAME = 'Voir les 3 expériences précédentes';

/** A color of the theme as the CSSOM writes it. */
const cssColor = name => serializeCssValue({ property: 'color', value: theme.colors[name] });

/** The arrow after the text, hidden from screen readers. */
const getArrow = () => screen.getByText('↓');

describe('EarlierJobsToggle', () => {
  afterEach(async () => {
    await act(() => i18n.changeLanguage('fr'));
  });

  it('renders nothing without props', () => {
    const { container } = render(<EarlierJobsToggle />);

    expect(container).toBeEmptyDOMElement();
  });

  it.each([
    ['0', 0],
    ['a negative number', -1],
    ['a fraction', 1.5],
    ['NaN', Number.NaN],
    ['a string', '3'],
  ])('renders nothing for a count that is %s', (_, count) => {
    const { container } = render(<EarlierJobsToggle count={count} />);

    expect(container).toBeEmptyDOMElement();
  });

  it('offers to show the earlier jobs, which it names and controls, with a down arrow', () => {
    render(
      <EarlierJobsToggle
        count={3}
        controls="job-list"
      />,
    );
    const button = screen.getByRole('button', { name: SHOW_NAME });

    expect(button).toHaveAttribute('type', 'button');
    expect(button).toHaveAttribute('aria-expanded', 'false');
    expect(button).toHaveAttribute('aria-controls', 'job-list');
    expect(getArrow()).toHaveAttribute('aria-hidden', 'true');
    expect(declaredStyle({ element: getArrow(), property: 'transform' })).toBe('');
  });

  it('names a single earlier job in the singular', () => {
    render(<EarlierJobsToggle count={1} />);

    expect(
      screen.getByRole('button', { name: 'Voir l’expérience précédente' }),
    ).toBeInTheDocument();
  });

  it('reads Masquer once the jobs show, its arrow turned up', () => {
    render(
      <EarlierJobsToggle
        count={3}
        isExpanded
      />,
    );
    const button = screen.getByRole('button', { name: 'Masquer' });

    expect(button).toHaveAttribute('aria-expanded', 'true');
    expect(declaredStyle({ element: getArrow(), property: 'transform' })).toBe('rotate(180deg)');
  });

  it('calls onToggle on a click', () => {
    const onToggle = vi.fn();
    render(
      <EarlierJobsToggle
        count={3}
        onToggle={onToggle}
      />,
    );

    fireEvent.click(screen.getByRole('button', { name: SHOW_NAME }));

    expect(onToggle).toHaveBeenCalledOnce();
  });

  it('does not crash on a click without onToggle', () => {
    render(<EarlierJobsToggle count={3} />);

    fireEvent.click(screen.getByRole('button', { name: SHOW_NAME }));

    expect(screen.getByRole('button', { name: SHOW_NAME })).toBeInTheDocument();
  });

  it('writes its texts in English', async () => {
    const { rerender } = render(<EarlierJobsToggle count={3} />);
    await act(() => i18n.changeLanguage('en'));

    expect(screen.getByRole('button', { name: 'Show the 3 earlier jobs' })).toBeInTheDocument();

    rerender(
      <EarlierJobsToggle
        count={3}
        isExpanded
      />,
    );

    expect(screen.getByRole('button', { name: 'Hide' })).toBeInTheDocument();
  });

  it('is hidden without JavaScript, which could not show the jobs', () => {
    render(<EarlierJobsToggle count={3} />);
    const button = screen.getByRole('button', { name: SHOW_NAME });

    expect(declaredStyle({ element: button, property: 'display', media: NO_SCRIPT_QUERY })).toBe(
      'none',
    );
  });

  it('is a pill of the secondary actions, whose border lightens under a pointer', () => {
    render(<EarlierJobsToggle count={3} />);
    const button = screen.getByRole('button', { name: SHOW_NAME });

    expect(declaredStyle({ element: button, property: 'border-color' })).toBe(
      cssColor('border-control'),
    );
    expect(
      declaredStyle({
        element: button,
        property: 'border-color',
        pseudo: ':hover',
        media: HOVER_POINTER_QUERY,
      }),
    ).toBe(cssColor('border-control-hover'));
    expect(declaredStyle({ element: button, property: 'color' })).toBe(cssColor('foreground'));
    expect(declaredStyle({ element: getArrow(), property: 'color' })).toBe(
      cssColor('accent-foreground'),
    );
  });

  it('is as high as a finger target through its text and its padding', () => {
    render(<EarlierJobsToggle count={3} />);
    const button = screen.getByRole('button', { name: SHOW_NAME });

    expect(declaredStyle({ element: button, property: 'font-size' })).toBe(theme.fontSizes[16]);
    expect(declaredStyle({ element: button, property: 'line-height' })).toBe(
      String(theme.lineHeights[160]),
    );
    expect(declaredStyle({ element: button, property: 'padding' })).toBe(
      `${theme.space[12]} ${theme.space[20]}`,
    );
  });

  it('turns its arrow smoothly only for those who did not ask to reduce motion', () => {
    render(<EarlierJobsToggle count={3} />);

    expect(declaredStyle({ element: getArrow(), property: 'transition' })).toBe('');
    expect(
      declaredStyle({ element: getArrow(), property: 'transition', media: FULL_MOTION_QUERY }),
    ).toMatch(/^transform /);
  });
});

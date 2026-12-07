import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { declaredStyle, serializeCssValue } from '../../styleTestUtils.js';
import { theme } from '../../theme/index.ts';
import { HOVER_POINTER_QUERY } from '../../theme/constants.ts';
import ActionLink from './ActionLink.tsx';

const colorOf = ({ property = 'color', name }) =>
  serializeCssValue({ property, value: theme.colors[name] });

describe('ActionLink', () => {
  it('renders nothing without any props', () => {
    const { container } = render(<ActionLink />);

    expect(container).toBeEmptyDOMElement();
  });

  it.each(['', '  ', undefined])('renders its text alone, as no link, for the URL %j', href => {
    render(<ActionLink href={href}>GitHub</ActionLink>);

    expect(screen.queryByRole('link')).not.toBeInTheDocument();
    expect(screen.getByText('GitHub')).toBeInTheDocument();
  });

  it('renders a link in the same tab by default', () => {
    render(<ActionLink href="/#projects">Projets</ActionLink>);

    const link = screen.getByRole('link', { name: 'Projets' });
    expect(link).toHaveAttribute('href', '/#projects');
    expect(link).not.toHaveAttribute('target');
    expect(link).not.toHaveAttribute('download');
  });

  it('opens a new tab with an arrow hidden from screen readers, which announce the new tab', () => {
    render(
      <ActionLink
        href="https://github.com/AIssoufi"
        opensNewTab
      >
        GitHub
      </ActionLink>,
    );

    const link = screen.getByRole('link', { name: 'GitHub (nouvel onglet)' });
    expect(link).toHaveAttribute('target', '_blank');
    expect(link).toHaveTextContent(/^GitHub ↗/);
    expect(screen.getByText('↗')).toHaveAttribute('aria-hidden', 'true');
  });

  it('colors the arrow with the accent on demand', () => {
    render(
      <ActionLink
        href="/cv.pdf"
        opensNewTab
        arrowTone="accent"
      >
        CV
      </ActionLink>,
    );

    expect(declaredStyle({ element: screen.getByText('↗'), property: 'color' })).toBe(
      colorOf({ name: 'accent-foreground' }),
    );
  });

  it('downloads its file on demand', () => {
    render(
      <ActionLink
        href="/cv.pdf"
        download
      >
        Télécharger le CV
      </ActionLink>,
    );

    expect(screen.getByRole('link', { name: 'Télécharger le CV' })).toHaveAttribute('download');
  });

  it('calls onClick when clicked', async () => {
    const onClick = vi.fn();
    render(
      <ActionLink
        href="#about"
        onClick={onClick}
      >
        À propos
      </ActionLink>,
    );

    await userEvent.click(screen.getByRole('link'));

    expect(onClick).toHaveBeenCalledOnce();
  });

  it('draws an outlined pill by default, whose border lightens under a pointer that hovers', () => {
    render(<ActionLink href="/">GitHub</ActionLink>);

    const link = screen.getByRole('link');
    expect(declaredStyle({ element: link, property: 'border-radius' })).toBe(theme.radii.pill);
    expect(declaredStyle({ element: link, property: 'border-color' })).toBe(
      colorOf({ property: 'border-color', name: 'border-control' }),
    );
    expect(
      declaredStyle({
        element: link,
        property: 'border-color',
        pseudo: ':hover',
        media: HOVER_POINTER_QUERY,
      }),
    ).toBe(colorOf({ property: 'border-color', name: 'border-control-hover' }));
  });

  it('draws the primary link in dark text on the accent', () => {
    render(
      <ActionLink
        href="/"
        variant="primary"
      >
        Télécharger le CV
      </ActionLink>,
    );

    const link = screen.getByRole('link');
    expect(declaredStyle({ element: link, property: 'background-color' })).toBe(
      colorOf({ property: 'background-color', name: 'accent' }),
    );
    expect(declaredStyle({ element: link, property: 'color' })).toBe(
      colorOf({ name: 'on-accent' }),
    );
  });

  it('writes the small link in the mono font, with a finger target around it', () => {
    render(
      <ActionLink
        href="/"
        size="sm"
      >
        GitHub
      </ActionLink>,
    );

    const link = screen.getByRole('link');
    expect(declaredStyle({ element: link, property: 'font-family' })).toBe(
      serializeCssValue({ property: 'font-family', value: theme.fonts.mono }),
    );
    expect(declaredStyle({ element: link, property: 'position' })).toBe('relative');
    expect(declaredStyle({ element: link, property: 'content', pseudo: '::after' })).toBe('""');
  });

  it.each([
    ['primary', 'medium'],
    ['secondary', 'regular'],
  ])('writes the small %s link a step lighter, 8 × 12 px around its text', (variant, weight) => {
    render(
      <ActionLink
        href="/"
        size="sm"
        variant={variant}
      >
        GitHub
      </ActionLink>,
    );

    const link = screen.getByRole('link');
    expect(declaredStyle({ element: link, property: 'font-weight' })).toBe(
      String(theme.fontWeights[weight]),
    );
    expect(declaredStyle({ element: link, property: 'padding' })).toBe(
      `${theme.space[8]} ${theme.space[12]}`,
    );
  });

  it('keeps the medium primary link in the semibold weight', () => {
    render(
      <ActionLink
        href="/"
        variant="primary"
      >
        Télécharger le CV
      </ActionLink>,
    );

    expect(declaredStyle({ element: screen.getByRole('link'), property: 'font-weight' })).toBe(
      String(theme.fontWeights.semibold),
    );
  });
});

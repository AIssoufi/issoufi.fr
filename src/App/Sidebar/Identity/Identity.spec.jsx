import { act, render, screen, within } from '@testing-library/react';

import i18n from '../../../i18n/index.ts';
import { declaredStyle, serializeCssValue } from '../../../styleTestUtils.js';
import { theme } from '../../../theme/index.ts';
import Identity from './Identity.tsx';

const colorOf = name => serializeCssValue({ property: 'color', value: theme.colors[name] });

describe('Identity', () => {
  afterEach(async () => {
    await act(() => i18n.changeLanguage('fr'));
  });

  it('renders the identity without any props', () => {
    render(<Identity />);

    expect(screen.getByText('Issoufi ADAM')).toBeInTheDocument();
  });

  it('shows the city behind a dot hidden from screen readers', () => {
    render(<Identity />);

    const location = screen.getByText('Paris, France');
    const dot = location.querySelector('span');
    expect(dot).toHaveAttribute('aria-hidden', 'true');
    expect(declaredStyle({ element: dot, property: 'background-color' })).toBe(colorOf('accent'));
  });

  it('shows what it is given at the end of the row of the location badge, before the name', () => {
    render(<Identity besideLocation={<button type="button">Beside</button>} />);

    const beside = screen.getByRole('button', { name: 'Beside' });
    const row = screen.getByText('Paris, France').parentElement;
    expect(beside.parentElement).toBe(row);
    expect(row.lastElementChild).toBe(beside);
    expect(beside.compareDocumentPosition(screen.getByText('Issoufi ADAM'))).toBe(
      Node.DOCUMENT_POSITION_FOLLOWING,
    );
    expect(declaredStyle({ element: row, property: 'justify-content' })).toBe('space-between');
    expect(declaredStyle({ element: row, property: 'flex-wrap' })).toBe('wrap');
  });

  it('leaves the location badge alone on its row when given nothing beside it', () => {
    render(<Identity besideLocation={null} />);

    const row = screen.getByText('Paris, France').parentElement;
    expect(row.children).toHaveLength(1);
  });

  it('writes the name in a paragraph, since each page has its own h1', () => {
    render(<Identity />);

    expect(screen.getByText('Issoufi ADAM').tagName).toBe('P');
    expect(screen.queryByRole('heading')).not.toBeInTheDocument();
  });

  it('writes the job title with its last word in the accent', () => {
    render(<Identity />);

    const accent = screen.getByText('senior');
    expect(accent.closest('p')).toHaveTextContent('Développeur fullstack senior');
    expect(declaredStyle({ element: accent, property: 'color' })).toBe(
      colorOf('accent-foreground'),
    );
  });

  it('lists the three main technologies in a labelled list', () => {
    render(<Identity />);

    const list = screen.getByRole('list', { name: 'Technologies principales' });
    expect(
      within(list)
        .getAllByRole('listitem')
        .map(item => item.textContent),
    ).toEqual(['Node.js', 'TypeScript', 'React']);
  });

  it('sizes the name as the mockups at each width', () => {
    render(<Identity />);

    const name = screen.getByText('Issoufi ADAM');
    expect(declaredStyle({ element: name, property: 'font-size' })).toBe('38px');
    expect(
      declaredStyle({
        element: name,
        property: 'font-size',
        media: `(min-width: ${theme.screens.tablet})`,
      }),
    ).toBe('52px');
    expect(
      declaredStyle({
        element: name,
        property: 'font-size',
        media: `(min-width: ${theme.screens.desktop})`,
      }),
    ).toBe('60px');
  });

  it('writes the texts in English', async () => {
    await act(() => i18n.changeLanguage('en'));
    render(<Identity />);

    expect(screen.getByText('Paris, France')).toBeInTheDocument();
    expect(screen.getByText('Senior').closest('p')).toHaveTextContent('Senior fullstack developer');
    expect(screen.getByRole('list', { name: 'Main technologies' })).toBeInTheDocument();
  });
});

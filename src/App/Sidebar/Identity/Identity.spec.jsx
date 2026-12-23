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

  it('starts the row with the logo, hidden from screen readers, 12 px before the location badge', () => {
    render(<Identity />);

    const location = screen.getByText('Paris, France');
    const start = location.parentElement;
    const [logo] = start.children;
    expect(start.children).toHaveLength(2);
    expect(start.lastElementChild).toBe(location);
    expect(logo).toHaveAttribute('aria-hidden', 'true');
    expect(logo.querySelector('svg')).toBeInTheDocument();
    expect(start.parentElement.firstElementChild).toBe(start);
    expect(declaredStyle({ element: start, property: 'display' })).toBe('flex');
    expect(declaredStyle({ element: start, property: 'gap' })).toBe('12px');
  });

  it('shows what it is given at the end of the row of the logo and the location badge, before the name', () => {
    render(<Identity besideLocation={<button type="button">Beside</button>} />);

    const beside = screen.getByRole('button', { name: 'Beside' });
    const row = screen.getByText('Paris, France').parentElement.parentElement;
    expect(beside.parentElement).toBe(row);
    expect(row.children).toHaveLength(2);
    expect(row.lastElementChild).toBe(beside);
    expect(beside.compareDocumentPosition(screen.getByText('Issoufi ADAM'))).toBe(
      Node.DOCUMENT_POSITION_FOLLOWING,
    );
    expect(declaredStyle({ element: row, property: 'justify-content' })).toBe('space-between');
    expect(declaredStyle({ element: row, property: 'flex-wrap' })).toBe('wrap');
  });

  it('leaves the logo and the location badge alone on their row when given nothing beside them', () => {
    render(<Identity besideLocation={null} />);

    const row = screen.getByText('Paris, France').parentElement.parentElement;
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

  it('says which jobs interest him right after the job title, before the technologies', () => {
    render(<Identity />);

    const interest = screen.getByText(/^Ce qui m’intéresse/);
    expect(interest.tagName).toBe('P');
    expect(interest).toHaveTextContent(
      'Ce qui m’intéresse : des postes en React et Node.js, avec un design system à construire ou à faire grandir.',
    );
    expect(interest.previousElementSibling).toBe(screen.getByText('senior').closest('p'));
    expect(interest.nextElementSibling).toBe(
      screen.getByRole('list', { name: 'Technologies principales' }),
    );
    expect(declaredStyle({ element: interest, property: 'color' })).toBe(
      colorOf('foreground-secondary'),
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
    expect(
      screen.getByText(
        'I am interested in React and Node.js roles with a design system to build or grow.',
      ),
    ).toBeInTheDocument();
    expect(screen.getByRole('list', { name: 'Main technologies' })).toBeInTheDocument();
  });
});

import { render, screen } from '@testing-library/react';

import { declaredStyle, serializeCssValue } from '../../styleTestUtils.js';
import { theme } from '../../theme/index.ts';
import TagList from './TagList.tsx';

const colorOf = name => serializeCssValue({ property: 'color', value: theme.colors[name] });

describe('TagList', () => {
  it('renders nothing without any props', () => {
    const { container } = render(<TagList />);

    expect(container).toBeEmptyDOMElement();
  });

  it('lists the tags in order, as a list that screen readers announce', () => {
    render(
      <TagList
        tags={['Node.js', 'React']}
        label="Technologies"
      />,
    );

    const list = screen.getByRole('list', { name: 'Technologies' });
    expect(screen.getAllByRole('listitem').map(item => item.textContent)).toEqual([
      'Node.js',
      'React',
    ]);
    expect(list).toContainElement(screen.getByText('Node.js'));
  });

  it.each([
    ['an empty list', []],
    ['blank tags only', ['', '  ']],
    ['a string in place of a list', 'React'],
    ['null', null],
  ])('renders nothing for %s', (_, tags) => {
    const { container } = render(<TagList tags={tags} />);

    expect(container).toBeEmptyDOMElement();
  });

  it('leaves out the blank and missing tags, and shows a repeated one once', () => {
    render(<TagList tags={['React', '', undefined, null, 42, 'Vite', 'React']} />);

    expect(screen.getAllByRole('listitem').map(item => item.textContent)).toEqual([
      'React',
      'Vite',
    ]);
  });

  it('names the list only with a label', () => {
    render(
      <TagList
        tags={['React']}
        label=""
      />,
    );

    expect(screen.getByRole('list')).not.toHaveAttribute('aria-label');
  });

  it('draws accent tags by default, lime on dark olive, in the mono font', () => {
    render(<TagList tags={['React']} />);

    const tag = screen.getByRole('listitem');
    expect(declaredStyle({ element: tag, property: 'color' })).toBe(colorOf('accent-foreground'));
    expect(declaredStyle({ element: tag, property: 'background-color' })).toBe(
      serializeCssValue({ property: 'background-color', value: theme.colors['accent-surface'] }),
    );
    expect(declaredStyle({ element: tag, property: 'font-family' })).toBe(
      serializeCssValue({ property: 'font-family', value: theme.fonts.mono }),
    );
    expect(declaredStyle({ element: tag, property: 'font-size' })).toBe(theme.fontSizes[12]);
  });

  it('draws outline tags in soft text, in a gray outline without fill', () => {
    render(
      <TagList
        tags={['React']}
        variant="outline"
      />,
    );

    const tag = screen.getByRole('listitem');
    expect(declaredStyle({ element: tag, property: 'color' })).toBe(colorOf('foreground-soft'));
    expect(declaredStyle({ element: tag, property: 'border-color' })).toBe(
      serializeCssValue({ property: 'border-color', value: theme.colors['border-control'] }),
    );
    expect(declaredStyle({ element: tag, property: 'background-color' })).toBe('');
  });

  it('draws compact accent tags, 2 × 8 px around their text with their border, 4 px apart', () => {
    render(<TagList tags={['React', 'Vite']} />);

    const [tag] = screen.getAllByRole('listitem');
    expect(declaredStyle({ element: tag, property: 'padding' })).toBe(
      `${theme.space[1]} ${theme.space[7]}`,
    );
    expect(declaredStyle({ element: tag, property: 'border-width' })).toBe(theme.borderWidths.thin);
    expect(declaredStyle({ element: screen.getByRole('list'), property: 'gap' })).toBe(
      theme.space[4],
    );
  });

  it('keeps the outline tags roomier, 6 px apart', () => {
    render(
      <TagList
        tags={['React', 'Vite']}
        variant="outline"
      />,
    );

    const [tag] = screen.getAllByRole('listitem');
    expect(declaredStyle({ element: tag, property: 'padding' })).toBe(
      `${theme.space[5]} ${theme.space[11]}`,
    );
    expect(declaredStyle({ element: screen.getByRole('list'), property: 'gap' })).toBe(
      theme.space[6],
    );
  });
});

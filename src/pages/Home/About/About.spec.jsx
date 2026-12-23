import { act, render, screen } from '@testing-library/react';

import { BUILD_MONTH_START } from '../../../hooks/useToday/constants.ts';
import { renderHydrated } from '../../../hydrationTestUtils.tsx';
import i18n from '../../../i18n/index.ts';
import { declaredStyle, serializeCssValue } from '../../../styleTestUtils.js';
import { theme } from '../../../theme/index.ts';
import { CAREER_START_YEAR } from '../../../utils/career.ts';
import About from './About.tsx';

const colorOf = name => serializeCssValue({ property: 'color', value: theme.colors[name] });

/** Years of React that the page shows on a date: whole years since 2017. */
const yearsOn = date => date.getFullYear() - CAREER_START_YEAR;

describe('About', () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(new Date(2026, 9, 17));
  });

  afterEach(async () => {
    vi.useRealTimers();
    await act(() => i18n.changeLanguage('fr'));
  });

  it('renders the about section without any props', () => {
    render(<About />);

    expect(screen.getByRole('region', { name: 'À propos' })).toHaveAttribute('id', 'about');
  });

  it('starts with his strong point, the design system, in the accent', () => {
    render(<About />);

    const accent = screen.getByText('design system');
    const [lead] = screen.getAllByText((_, element) => element.tagName === 'P');
    expect(accent.closest('p')).toBe(lead);
    expect(lead).toHaveTextContent(
      'Mon point fort, c’est le design system : je suis le référent de celui de Sewan, et mon projet Fanal a le sien.',
    );
    expect(declaredStyle({ element: accent, property: 'color' })).toBe(
      colorOf('accent-foreground'),
    );
  });

  it('counts the years of React from 2017, in the main text color', () => {
    render(<About />);

    const years = screen.getByText('9 ans');
    expect(years.closest('p')).toHaveTextContent(
      /^J’aime construire des sites \/ applications web depuis 2014\. En 2017, j’ai découvert Node\.js et React/,
    );
    expect(declaredStyle({ element: years, property: 'color' })).toBe(colorOf('foreground'));
    expect(declaredStyle({ element: years.closest('p'), property: 'color' })).toBe(
      colorOf('foreground-secondary'),
    );
  });

  it('writes a single year in the singular', () => {
    vi.setSystemTime(new Date(CAREER_START_YEAR + 1, 0, 1));
    render(<About />);

    expect(screen.getByText('1 an')).toBeInTheDocument();
  });

  it('highlights Claude Code in the paragraph about AI, after the one about React', () => {
    render(<About />);

    const paragraphs = screen.getAllByText((_, element) => element.tagName === 'P');
    expect(paragraphs).toHaveLength(4);
    expect(paragraphs[2]).toHaveTextContent(/^Ce qui me plaît dans React/);
    expect(paragraphs[3]).toHaveTextContent(/^Depuis 2023/);
    expect(screen.getByText('Claude Code').tagName).toBe('SPAN');
  });

  it('counts to the month of the build while hydrating, then to the date of the visitor', () => {
    vi.setSystemTime(new Date(BUILD_MONTH_START.getFullYear() + 2, 0, 1));

    renderHydrated(<About />);

    expect(screen.getByText(`${yearsOn(new Date())} ans`)).toBeInTheDocument();
  });

  it('writes its texts in English', async () => {
    render(<About />);
    await act(() => i18n.changeLanguage('en'));

    expect(screen.getByRole('region', { name: 'About' })).toBeInTheDocument();
    expect(screen.getByText('design systems').closest('p')).toHaveTextContent(
      /^My strong point is design systems/,
    );
    expect(screen.getByText('9 years')).toBeInTheDocument();
  });
});

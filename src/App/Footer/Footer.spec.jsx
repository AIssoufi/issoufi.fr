import { act, render, screen, within } from '@testing-library/react';
import { renderToString } from 'react-dom/server';
import { MemoryRouter } from 'react-router';

import { BUILD_MONTH_START } from '../../hooks/useToday/constants.ts';
import { renderHydrated } from '../../hydrationTestUtils.tsx';
import i18n from '../../i18n/index.ts';
import { declaredStyle, serializeCssValue } from '../../styleTestUtils.js';
import { withTheme } from '../../testUtils.tsx';
import { theme } from '../../theme/index.ts';
import Footer from './Footer.tsx';

/** Renders the footer on a page of the site, the French home unless told otherwise. */
const renderFooter = (path = '/') =>
  render(
    <MemoryRouter initialEntries={[path]}>
      <Footer />
    </MemoryRouter>,
  );

const getFooter = () => screen.getByRole('contentinfo');

describe('Footer', () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(new Date(2027, 0, 5));
  });

  afterEach(async () => {
    vi.useRealTimers();
    await act(() => i18n.changeLanguage('fr'));
  });

  it('renders the footer without any props', () => {
    renderFooter();

    expect(getFooter()).toBeInTheDocument();
  });

  it('writes the copyright of the current year, then the language toggle', () => {
    renderFooter();

    expect(getFooter()).toHaveTextContent(/^© 2027 Issoufi ADAM · FR – Français\/EN – English$/);
    expect(within(getFooter()).getByRole('group', { name: 'Langue' })).toBeInTheDocument();
  });

  it('hides the dot between them from screen readers', () => {
    renderFooter();

    expect(within(getFooter()).getByText('·')).toHaveAttribute('aria-hidden', 'true');
  });

  it('writes the year of the build in the page the build renders, then the year of the visitor', () => {
    const ThemeWrapper = withTheme(MemoryRouter);
    const buildHtml = renderToString(
      <ThemeWrapper>
        <Footer />
      </ThemeWrapper>,
    );
    expect(buildHtml).toContain(`© ${BUILD_MONTH_START.getFullYear()} Issoufi ADAM`);

    // Hydrated without a mismatch, which would fail the test
    renderHydrated(
      <MemoryRouter>
        <Footer />
      </MemoryRouter>,
    );

    expect(getFooter()).toHaveTextContent('© 2027 Issoufi ADAM');
  });

  it('writes the texts in English', async () => {
    await act(() => i18n.changeLanguage('en'));
    renderFooter('/en/');

    expect(within(getFooter()).getByRole('group', { name: 'Language' })).toBeInTheDocument();
  });

  it('writes in small mono letters, in the secondary text color', () => {
    renderFooter();

    expect(declaredStyle({ element: getFooter(), property: 'font-size' })).toBe('12px');
    expect(declaredStyle({ element: getFooter(), property: 'font-family' })).toBe(
      serializeCssValue({ property: 'font-family', value: theme.fonts.mono }),
    );
    expect(declaredStyle({ element: getFooter(), property: 'color' })).toBe(
      serializeCssValue({ property: 'color', value: theme.colors['foreground-secondary'] }),
    );
  });
});

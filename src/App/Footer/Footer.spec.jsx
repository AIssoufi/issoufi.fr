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

  it('writes the copyright of the current year, and leaves the language toggle to the header', () => {
    renderFooter();

    expect(screen.getByText('© 2027 Issoufi ADAM')).toBeInTheDocument();
    expect(within(getFooter()).queryByRole('group')).not.toBeInTheDocument();
  });

  it.each([
    ['fr', '/', 'Mentions légales', '/mentions-legales'],
    ['fr', '/page-inconnue', 'Mentions légales', '/mentions-legales'],
    ['en', '/en/', 'Legal notice', '/en/mentions-legales'],
  ])('links to the legal page alone, in %s at %s', async (language, path, name, href) => {
    await act(() => i18n.changeLanguage(language));
    renderFooter(path);

    const link = within(getFooter()).getByRole('link');
    expect(link).toHaveAccessibleName(name);
    expect(link).toHaveAttribute('href', href);
    expect(link).not.toHaveAttribute('aria-current');
  });

  it.each(['/mentions-legales', '/en/mentions-legales'])(
    'marks its link as the current page at %s',
    path => {
      renderFooter(path);

      expect(within(getFooter()).getByRole('link')).toHaveAttribute('aria-current', 'page');
    },
  );

  it('underlines its link, which its color does not tell from the copyright', () => {
    renderFooter();

    expect(
      declaredStyle({
        element: within(getFooter()).getByRole('link'),
        property: 'text-decoration',
      }),
    ).toBe('underline');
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

  it('writes the copyright in English', async () => {
    await act(() => i18n.changeLanguage('en'));
    renderFooter('/en/');

    expect(screen.getByText('© 2027 Issoufi ADAM')).toBeInTheDocument();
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

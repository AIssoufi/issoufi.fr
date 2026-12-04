import { act, render, screen } from '@testing-library/react';

import { CV_URLS } from '../../../constants/cv.ts';
import { GITHUB_PROFILE_URL, LINKEDIN_PROFILE_URL } from '../../../constants/profiles.ts';
import i18n from '../../../i18n/index.ts';
import { declaredStyle } from '../../../styleTestUtils.js';
import { theme } from '../../../theme/index.ts';
import Actions from './Actions.tsx';

const getCvLink = () => screen.getByRole('link', { name: 'Télécharger le CV' });

describe('Actions', () => {
  afterEach(async () => {
    await act(() => i18n.changeLanguage('fr'));
  });

  it('renders the actions without any props', () => {
    render(<Actions />);

    expect(screen.getAllByRole('link')).toHaveLength(3);
  });

  it('downloads the French CV from a French page, in the same tab', () => {
    render(<Actions />);

    expect(getCvLink()).toHaveAttribute('href', CV_URLS.fr);
    expect(getCvLink()).toHaveAttribute('download');
    expect(getCvLink()).not.toHaveAttribute('target');
  });

  it('downloads the English CV from an English page', async () => {
    await act(() => i18n.changeLanguage('en'));
    render(<Actions />);

    expect(screen.getByRole('link', { name: 'Download my CV' })).toHaveAttribute(
      'href',
      CV_URLS.en,
    );
  });

  it('opens the GitHub and LinkedIn profiles in a new tab', () => {
    render(<Actions />);

    const github = screen.getByRole('link', { name: /^GitHub/ });
    const linkedIn = screen.getByRole('link', { name: /^LinkedIn/ });
    expect(github).toHaveAttribute('href', GITHUB_PROFILE_URL);
    expect(linkedIn).toHaveAttribute('href', LINKEDIN_PROFILE_URL);
    expect(github).toHaveAttribute('target', '_blank');
    expect(linkedIn).toHaveAttribute('target', '_blank');
  });

  it('gives the CV the whole first row on a phone, then lays the buttons in a row', () => {
    const { container } = render(<Actions />);

    const wrapper = container.firstElementChild;
    expect(declaredStyle({ element: getCvLink(), property: 'grid-column' })).toMatch(/^1 ?\/ ?-1$/);
    expect(declaredStyle({ element: wrapper, property: 'display' })).toBe('grid');
    expect(
      declaredStyle({
        element: wrapper,
        property: 'display',
        media: `(min-width: ${theme.screens.tablet})`,
      }),
    ).toBe('flex');
  });
});

import { act, fireEvent, render, screen } from '@testing-library/react';

import { CV_URLS } from '../../../constants/cv.ts';
import { GITHUB_PROFILE_URL, LINKEDIN_PROFILE_URL } from '../../../constants/profiles.ts';
import i18n from '../../../i18n/index.ts';
import { declaredStyle, serializeCssValue } from '../../../styleTestUtils.js';
import {
  FULL_MOTION_QUERY,
  HOVER_POINTER_QUERY,
  SPOTLIGHT_X_PROPERTY,
  SPOTLIGHT_Y_PROPERTY,
  TILT_X_PROPERTY,
  TILT_Y_PROPERTY,
} from '../../../theme/constants.ts';
import { theme } from '../../../theme/index.ts';
import Contact from './Contact.tsx';

describe('Contact', () => {
  afterEach(async () => {
    await act(() => i18n.changeLanguage('fr'));
  });

  it('renders the contact section without any props', () => {
    render(<Contact />);

    expect(screen.getByRole('region', { name: 'Contact' })).toHaveAttribute('id', 'contact');
  });

  it('invites to write to the email address, which opens the mail app', () => {
    render(<Contact />);

    expect(screen.getByText('Écrivez-moi directement :')).toBeInTheDocument();
    const email = screen.getByRole('link', { name: 'contact@issoufi.fr' });
    expect(email).toHaveAttribute('href', 'mailto:contact@issoufi.fr');
    expect(email).not.toHaveAttribute('target');
  });

  it('underlines the email address in the accent', () => {
    render(<Contact />);

    expect(
      declaredStyle({
        element: screen.getByRole('link', { name: 'contact@issoufi.fr' }),
        property: 'border-bottom',
      }),
    ).toContain(serializeCssValue({ property: 'color', value: theme.colors.accent }));
  });

  it('gives the email address a finger target, since it is 38 px high on a phone', () => {
    render(<Contact />);
    const email = screen.getByRole('link', { name: 'contact@issoufi.fr' });

    expect(declaredStyle({ element: email, property: 'position' })).toBe('relative');
    expect(declaredStyle({ element: email, property: 'position', pseudo: '::after' })).toBe(
      'absolute',
    );
  });

  it('opens the profiles and the French CV in new tabs', () => {
    render(<Contact />);

    expect(screen.getByRole('link', { name: 'GitHub (nouvel onglet)' })).toHaveAttribute(
      'href',
      GITHUB_PROFILE_URL,
    );
    expect(screen.getByRole('link', { name: 'LinkedIn (nouvel onglet)' })).toHaveAttribute(
      'href',
      LINKEDIN_PROFILE_URL,
    );
    expect(screen.getByRole('link', { name: 'CV (nouvel onglet)' })).toHaveAttribute(
      'href',
      CV_URLS.fr,
    );
  });

  it('writes its invitation and opens the CV in English', async () => {
    render(<Contact />);
    await act(() => i18n.changeLanguage('en'));

    expect(screen.queryByText('Écrivez-moi directement :')).not.toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'CV (opens in a new tab)' })).toHaveAttribute(
      'href',
      CV_URLS.en,
    );
  });

  it('lights up under the pointer, around the point that it hovers', () => {
    render(<Contact />);
    const card = screen.getByText('Écrivez-moi directement :').parentElement;

    fireEvent.pointerMove(card, { clientX: 120, clientY: 40 });

    expect(card.style.getPropertyValue(SPOTLIGHT_X_PROPERTY)).toBe('120px');
    expect(card.style.getPropertyValue(SPOTLIGHT_Y_PROPERTY)).toBe('40px');
    expect(
      declaredStyle({
        element: card,
        property: 'opacity',
        pseudo: ':hover::before',
        media: HOVER_POINTER_QUERY,
      }),
    ).toBe('1');
  });

  it('tilts towards the point under the pointer, and keeps the transition of its border', () => {
    render(<Contact />);
    const card = screen.getByText('Écrivez-moi directement :').parentElement;
    vi.spyOn(card, 'getBoundingClientRect').mockReturnValue(
      DOMRect.fromRect({ width: 400, height: 200 }),
    );

    fireEvent.pointerMove(card, { clientX: 300, clientY: 50 });

    expect(card.style.getPropertyValue(TILT_X_PROPERTY)).toBe('0.5');
    expect(card.style.getPropertyValue(TILT_Y_PROPERTY)).toBe('-0.5');
    expect(
      declaredStyle({
        element: card,
        property: 'transform',
        pseudo: ':hover',
        media: `${HOVER_POINTER_QUERY} and ${FULL_MOTION_QUERY}`,
      }),
    ).toContain(`rotateY(calc(var(${TILT_X_PROPERTY}, 0)`);
    expect(declaredStyle({ element: card, property: 'transition' })).toContain('border-color');
  });
});

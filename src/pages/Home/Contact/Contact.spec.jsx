import { act, fireEvent, render, screen } from '@testing-library/react';

import { stubClipboard } from '../../../clipboardTestUtils.ts';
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

/** Sentence above the email address, as the screen shows it. */
const INTRO = 'Un poste, un projet ou simplement une question ? Écrivez-moi.';

describe('Contact', () => {
  beforeEach(() => {
    stubClipboard({ writeText: vi.fn().mockResolvedValue(undefined) });
  });

  afterEach(async () => {
    stubClipboard();
    await act(() => i18n.changeLanguage('fr'));
  });

  it('renders the contact section without any props', () => {
    render(<Contact />);

    expect(screen.getByRole('region', { name: 'Contact' })).toHaveAttribute('id', 'contact');
  });

  it('invites to write to the email address, which opens the mail app', () => {
    render(<Contact />);

    const intro = screen.getByText(INTRO);
    // A narrow no-break space keeps the question mark on the line of its word
    expect(intro.textContent).toContain('question\u202f?');
    const email = screen.getByRole('link', { name: 'contact@issoufi.fr' });
    expect(email).toHaveAttribute('href', 'mailto:contact@issoufi.fr');
    expect(email).not.toHaveAttribute('target');
  });

  it('writes its invitation at 16 px', () => {
    render(<Contact />);

    expect(declaredStyle({ element: screen.getByText(INTRO), property: 'font-size' })).toBe(
      theme.fontSizes[16],
    );
  });

  it('puts the copy button beside the email address, on a row that wraps when room lacks', () => {
    render(<Contact />);
    const email = screen.getByRole('link', { name: 'contact@issoufi.fr' });
    const row = email.parentElement;

    expect(row).toContainElement(screen.getByRole('button', { name: 'Copier l’adresse e-mail' }));
    expect(declaredStyle({ element: row, property: 'display' })).toBe('flex');
    expect(declaredStyle({ element: row, property: 'flex-wrap' })).toBe('wrap');
  });

  it('links to no profile and no CV, which the header holds', () => {
    render(<Contact />);

    expect(screen.getAllByRole('link')).toHaveLength(1);
    expect(screen.queryByRole('link', { name: /GitHub|LinkedIn|CV/ })).not.toBeInTheDocument();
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

  it('writes its invitation and names its copy button in English', async () => {
    render(<Contact />);
    await act(() => i18n.changeLanguage('en'));

    expect(
      screen.getByText('A job, a project or just a question? Write to me.'),
    ).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Copy the email address' })).toBeInTheDocument();
  });

  it('lights up under the pointer, around the point that it hovers', () => {
    render(<Contact />);
    const card = screen.getByText(INTRO).parentElement;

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
    const card = screen.getByText(INTRO).parentElement;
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

import { act, fireEvent, render, screen } from '@testing-library/react';
import { renderToString } from 'react-dom/server';

import { renderHydrated } from '../../../../hydrationTestUtils.tsx';
import i18n from '../../../../i18n/index.ts';
import { declaredStyle, serializeCssValue } from '../../../../styleTestUtils.js';
import { HOVER_POINTER_QUERY } from '../../../../theme/constants.ts';
import { theme } from '../../../../theme/index.ts';
import { COPIED_FEEDBACK_MS } from './constants.ts';
import CopyEmailButton from './CopyEmailButton.tsx';
import { stubClipboard } from '../../../../clipboardTestUtils.ts';

const EMAIL = 'contact@issoufi.fr';
const BUTTON_NAME = 'Copier l’adresse e-mail';

/** A color of the theme as the CSSOM writes it. */
const cssColor = name => serializeCssValue({ property: 'color', value: theme.colors[name] });

/** Clicks the button and waits for the answer of the clipboard. */
const clickCopy = async (name = BUTTON_NAME) => {
  await act(async () => {
    fireEvent.click(screen.getByRole('button', { name }));
  });
};

describe('CopyEmailButton', () => {
  let writeText;

  beforeEach(() => {
    writeText = vi.fn().mockResolvedValue(undefined);
    stubClipboard({ writeText });
  });

  afterEach(async () => {
    vi.useRealTimers();
    stubClipboard();
    await act(() => i18n.changeLanguage('fr'));
  });

  it('renders nothing without props', () => {
    const { container } = render(<CopyEmailButton />);

    expect(container).toBeEmptyDOMElement();
  });

  it.each([
    ['an empty', ''],
    ['a blank', '  '],
    ['a non-string', 42],
  ])('renders nothing for %s address', (_label, email) => {
    const { container } = render(<CopyEmailButton email={email} />);

    expect(container).toBeEmptyDOMElement();
  });

  it('renders nothing without the Clipboard API, which a page served over HTTP lacks', () => {
    stubClipboard();
    const { container } = render(<CopyEmailButton email={EMAIL} />);

    expect(container).toBeEmptyDOMElement();
  });

  it('is left out of the HTML of the build, which cannot know the browser', () => {
    expect(renderToString(<CopyEmailButton email={EMAIL} />)).toBe('');
  });

  it('shows once the page that the build wrote without it is hydrated', () => {
    renderHydrated(<CopyEmailButton email={EMAIL} />);

    expect(screen.getByRole('button', { name: BUTTON_NAME })).toBeInTheDocument();
  });

  it('shows a button that reads Copier, named after the address, with a hidden icon', () => {
    render(<CopyEmailButton email={EMAIL} />);
    const button = screen.getByRole('button', { name: BUTTON_NAME });

    expect(button).toHaveAttribute('type', 'button');
    expect(button).not.toHaveAttribute('aria-label');
    expect(button.querySelector('svg')).toHaveAttribute('aria-hidden', 'true');
  });

  it('says Copier alone in a polite live region, the address hidden after it', () => {
    render(<CopyEmailButton email={EMAIL} />);
    const status = screen.getByText('Copier');

    expect(status).toHaveAttribute('aria-live', 'polite');
    expect(status.textContent).toBe('Copier');
    expect(screen.getByText('l’adresse e-mail')).not.toBe(status);
  });

  it('copies the address and reads Copié in a polite live region', async () => {
    render(<CopyEmailButton email={EMAIL} />);

    await clickCopy();

    expect(writeText).toHaveBeenCalledExactlyOnceWith(EMAIL);
    const status = screen.getByText('Copié');
    expect(status).toHaveAttribute('aria-live', 'polite');
    expect(screen.getByRole('button', { name: 'Copié' })).toContainElement(status);
    expect(screen.queryByText('l’adresse e-mail')).not.toBeInTheDocument();
  });

  it(`reads Copier again in its usual colors after ${COPIED_FEEDBACK_MS} ms`, async () => {
    vi.useFakeTimers();
    render(<CopyEmailButton email={EMAIL} />);
    const button = screen.getByRole('button', { name: BUTTON_NAME });

    await clickCopy();
    act(() => {
      vi.advanceTimersByTime(COPIED_FEEDBACK_MS - 1);
    });
    expect(button).toHaveAccessibleName('Copié');

    act(() => {
      vi.advanceTimersByTime(1);
    });
    expect(button).toHaveAccessibleName(BUTTON_NAME);
    expect(declaredStyle({ element: button, property: 'color' })).toBe(cssColor('foreground'));
    expect(declaredStyle({ element: button, property: 'border-color' })).toBe(
      cssColor('border-control'),
    );
  });

  it('never reads Copié when the browser refuses the copy', async () => {
    stubClipboard({
      writeText: vi.fn().mockRejectedValue(new DOMException('Denied', 'NotAllowedError')),
    });
    render(<CopyEmailButton email={EMAIL} />);

    await clickCopy();

    expect(screen.getByRole('button', { name: BUTTON_NAME })).toHaveTextContent('Copier');
    expect(screen.queryByText('Copié')).not.toBeInTheDocument();
  });

  it('reads in the text color, inside a border of the controls, before a copy', () => {
    render(<CopyEmailButton email={EMAIL} />);
    const button = screen.getByRole('button', { name: BUTTON_NAME });

    expect(declaredStyle({ element: button, property: 'color' })).toBe(cssColor('foreground'));
    expect(declaredStyle({ element: button, property: 'border-color' })).toBe(
      cssColor('border-control'),
    );
    expect(
      declaredStyle({
        element: button,
        property: 'border-color',
        pseudo: ':hover',
        media: HOVER_POINTER_QUERY,
      }),
    ).toBe(cssColor('border-control-hover'));
  });

  it('reads in the accent color for text, inside a dark olive border, once copied', async () => {
    render(<CopyEmailButton email={EMAIL} />);
    const button = screen.getByRole('button', { name: BUTTON_NAME });

    await clickCopy();

    expect(declaredStyle({ element: button, property: 'color' })).toBe(
      cssColor('accent-foreground'),
    );
    expect(declaredStyle({ element: button, property: 'border-color' })).toBe(
      cssColor('border-current'),
    );
    expect(
      declaredStyle({
        element: button,
        property: 'border-color',
        pseudo: ':hover',
        media: HOVER_POINTER_QUERY,
      }),
    ).toBe(cssColor('border-current'));
  });

  it('draws its icon in the color of its text, at the size of its token', () => {
    render(<CopyEmailButton email={EMAIL} />);
    const button = screen.getByRole('button', { name: BUTTON_NAME });

    expect(declaredStyle({ element: button, property: 'stroke', pseudo: ' svg' })).toBe(
      'currentcolor',
    );
    expect(declaredStyle({ element: button, property: 'width', pseudo: ' svg' })).toBe(
      theme.sizes['copy-icon'],
    );
    expect(declaredStyle({ element: button, property: 'height', pseudo: ' svg' })).toBe(
      theme.sizes['copy-icon'],
    );
  });

  it('writes in the mono font at 12 px, and gives a finger target, since it is 37 px high', () => {
    render(<CopyEmailButton email={EMAIL} />);
    const button = screen.getByRole('button', { name: BUTTON_NAME });

    expect(declaredStyle({ element: button, property: 'font-size' })).toBe(theme.fontSizes[12]);
    expect(declaredStyle({ element: button, property: 'font-family' })).toBe(
      serializeCssValue({ property: 'font-family', value: theme.fonts.mono }),
    );
    expect(declaredStyle({ element: button, property: 'position' })).toBe('relative');
    expect(declaredStyle({ element: button, property: 'position', pseudo: '::after' })).toBe(
      'absolute',
    );
  });

  it('reads Copy, then Copied, in English', async () => {
    render(<CopyEmailButton email={EMAIL} />);
    await act(() => i18n.changeLanguage('en'));
    const button = screen.getByRole('button', { name: 'Copy the email address' });
    expect(screen.getByText('Copy')).toHaveAttribute('aria-live', 'polite');

    await clickCopy('Copy the email address');

    expect(button).toHaveAccessibleName('Copied');
  });
});

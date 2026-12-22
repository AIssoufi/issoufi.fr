import { act, render, screen } from '@testing-library/react';

import { en } from '../../i18n/en.ts';
import { fr } from '../../i18n/fr.ts';
import i18n from '../../i18n/index.ts';
import { HOST_PRIVACY_POLICY_URL } from './constants.ts';
import { Legal } from './Legal.tsx';

describe('Legal', () => {
  afterEach(async () => {
    await act(() => i18n.changeLanguage('fr'));
  });

  it('has a single main landmark and a single level 1 heading, then one heading per section', () => {
    render(<Legal />);

    expect(screen.getAllByRole('main')).toHaveLength(1);
    expect(screen.getAllByRole('heading').map(({ tagName }) => tagName)).toEqual([
      'H1',
      'H2',
      'H2',
      'H2',
    ]);
    expect(screen.getByRole('heading', { level: 1, name: 'Mentions légales' })).toBeInTheDocument();
  });

  it.each([
    ['fr', fr],
    ['en', en],
  ])('writes every text of the page in %s', async (language, { legal }) => {
    await act(() => i18n.changeLanguage(language));
    render(<Legal />);

    const { textContent } = screen.getByRole('main');
    const texts = Object.values(legal).flatMap(group =>
      typeof group === 'string' ? group : Object.values(group),
    );
    texts.forEach(text => expect(textContent).toContain(text));
  });

  it('links to the contact address, and to the privacy policy of the host in a new tab', () => {
    render(<Legal />);

    expect(screen.getByRole('link', { name: 'contact@issoufi.fr' })).toHaveAttribute(
      'href',
      'mailto:contact@issoufi.fr',
    );
    const policyLink = screen.getByRole('link', { name: /^Politique de confidentialité/ });
    expect(policyLink).toHaveAttribute('href', HOST_PRIVACY_POLICY_URL);
    expect(policyLink).toHaveAttribute('target', '_blank');
  });
});

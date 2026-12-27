import { act, render, screen } from '@testing-library/react';

import { en } from '../../i18n/en.ts';
import { fr } from '../../i18n/fr.ts';
import i18n from '../../i18n/index.ts';
import { removeTranslationTags } from '../../utils/strings.ts';
import {
  HOST_DATA_AGREEMENT_URL,
  HOST_PRIVACY_POLICY_URL,
  MAILBOX_PRIVACY_CONTACT_URLS,
} from './constants.ts';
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
  ])('writes every text of the page in %s', async (language, { legal, newTabLink }) => {
    await act(() => i18n.changeLanguage(language));
    render(<Legal />);

    // Without the notice of the links to a new tab, which only screen readers read
    const textContent = screen
      .getByRole('main')
      .textContent.replaceAll(` ${newTabLink.notice}`, '');
    const texts = Object.values(legal).flatMap(group =>
      typeof group === 'string' ? group : Object.values(group),
    );
    texts.forEach(text => expect(textContent).toContain(removeTranslationTags(text)));
  });

  it.each([
    ['fr', /^accord de traitement des données de Cloudflare/, HOST_DATA_AGREEMENT_URL],
    ['fr', /^demander une copie de ces clauses à Apple/, MAILBOX_PRIVACY_CONTACT_URLS.fr],
    ['en', /^Cloudflare data processing addendum/, HOST_DATA_AGREEMENT_URL],
    ['en', /^ask Apple for a copy of these clauses/, MAILBOX_PRIVACY_CONTACT_URLS.en],
  ])(
    'links in %s to the safeguards of a transfer, in a new tab: %s',
    async (language, name, url) => {
      await act(() => i18n.changeLanguage(language));
      render(<Legal />);

      const link = screen.getByRole('link', { name });
      expect(link).toHaveAttribute('href', url);
      expect(link).toHaveAttribute('target', '_blank');
    },
  );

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

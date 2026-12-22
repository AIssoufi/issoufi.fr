import { DEFAULT_LANGUAGE } from '../../i18n/constants.ts';
import { getMailboxPrivacyContactUrl } from './utils.ts';

describe('getMailboxPrivacyContactUrl', () => {
  it.each([
    ['fr', 'https://www.apple.com/fr/legal/privacy/contact/'],
    ['en', 'https://www.apple.com/legal/privacy/contact/'],
  ])('gives the page written in %s', (language, url) => {
    expect(getMailboxPrivacyContactUrl(language)).toBe(url);
  });

  it.each([undefined, null, '', 'de', 'EN', 'en-US', 'toString', 42, {}])(
    'gives the page in the default language for %j',
    language => {
      expect(getMailboxPrivacyContactUrl(language)).toBe(
        getMailboxPrivacyContactUrl(DEFAULT_LANGUAGE),
      );
    },
  );
});

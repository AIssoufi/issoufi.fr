import type { Language } from '../../i18n/types.ts';
import { MAILBOX_PRIVACY_CONTACT_URLS } from './constants.ts';

/** Tells whether the contact page of Apple is known in a language. */
const hasMailboxPrivacyContactUrl = (language: unknown): language is Language =>
  typeof language === 'string' && Object.hasOwn(MAILBOX_PRIVACY_CONTACT_URLS, language);

/**
 * Picks the page where Apple, which holds the mailbox of the publisher, takes the questions on
 * personal data, in the language of the page that links to it.
 *
 * It names the default language itself: with an import of the constants of `src/i18n/`, which hold
 * every text of the site, the build would take the modules that this lazy page shares with the
 * first load out of the main chunk, so the home page would load more files.
 *
 * @param language - Language of the page, e.g. `i18n.resolvedLanguage`. A value that is not a
 * language of the site counts as the default language, French.
 *
 * @example
 * getMailboxPrivacyContactUrl('en'); // 'https://www.apple.com/legal/privacy/contact/'
 * getMailboxPrivacyContactUrl('de'); // 'https://www.apple.com/fr/legal/privacy/contact/'
 */
export const getMailboxPrivacyContactUrl = (language: unknown): string =>
  MAILBOX_PRIVACY_CONTACT_URLS[hasMailboxPrivacyContactUrl(language) ? language : 'fr'];

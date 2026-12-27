import type { Language } from '../../i18n/types.ts';

/** Privacy policy of Cloudflare, the host: what it does with the data of the visitors. */
export const HOST_PRIVACY_POLICY_URL = 'https://www.cloudflare.com/privacypolicy/';

/**
 * Agreement under which Cloudflare processes that data for the site: it holds the safeguards of the
 * transfer outside the European Union (sections 6.2 and 6.4), which article 13 of the GDPR asks to
 * give access to.
 */
export const HOST_DATA_AGREEMENT_URL = 'https://www.cloudflare.com/cloudflare-customer-dpa/';

/**
 * Page of Apple, which holds the mailbox of the publisher, in each language: where its privacy
 * policy says to ask for a copy of the standard contractual clauses of its transfers.
 */
export const MAILBOX_PRIVACY_CONTACT_URLS = {
  fr: 'https://www.apple.com/fr/legal/privacy/contact/',
  en: 'https://www.apple.com/legal/privacy/contact/',
} as const satisfies Record<Language, string>;

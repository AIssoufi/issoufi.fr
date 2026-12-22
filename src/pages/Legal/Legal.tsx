import { useTranslation } from 'react-i18next';

import RichText from '../../components/RichText/index.ts';
import { CONTACT_EMAIL, CONTACT_EMAIL_URL } from '../../constants/profiles.ts';
import { HOST_DATA_AGREEMENT_URL, HOST_PRIVACY_POLICY_URL } from './constants.ts';
import LegalSection from './LegalSection/index.ts';
import { getMailboxPrivacyContactUrl } from './utils.ts';

import { EmailLink, HostPolicyLink, LegalPage, SentenceLink, Title } from './Legal.styled.ts';

/** Element of the `<link>` of the safeguards of the host, to the agreement that holds them. */
const HOST_SAFEGUARDS_TAGS = { link: <SentenceLink href={HOST_DATA_AGREEMENT_URL} /> };

/**
 * Legal page, which the footer of every page links to: who publishes the site and how to write to
 * them, who hosts it, and what it keeps about its visitors. French law asks a site for the first
 * two (LCEN, article 1-1), the GDPR (article 13) for what the host processes, where, what becomes
 * of the emails received, where to get the safeguards of each transfer, and the rights of the
 * visitors, and the CNIL recommends naming what a site stores in the browser without a consent.
 *
 * Its texts must stay true of the site as it runs: a change of the host, of the providers that
 * carry the emails (`CONTACT_EMAIL`), of what the site stores in the browser
 * (`LANGUAGE_STORAGE_KEY`, `STALE_CHUNK_RELOAD_STORAGE_KEY`), of its cookies or of a measure of its
 * visits changes them in the same pull request.
 */
export const Legal = () => {
  const { t, i18n } = useTranslation();

  return (
    <LegalPage>
      <Title>{t('legal.title')}</Title>
      <LegalSection title={t('legal.publisher.title')}>
        <p>{t('legal.publisher.name')}</p>
        <p>
          {t('legal.publisher.email')}{' '}
          <EmailLink href={CONTACT_EMAIL_URL}>{CONTACT_EMAIL}</EmailLink>
        </p>
      </LegalSection>
      <LegalSection title={t('legal.host.title')}>
        <p>{t('legal.host.name')}</p>
        <p>{t('legal.host.address')}</p>
        <p>{t('legal.host.phone')}</p>
      </LegalSection>
      <LegalSection title={t('legal.data.title')}>
        <p>{t('legal.data.cookies')}</p>
        <p>{t('legal.data.language')}</p>
        <p>{t('legal.data.reload')}</p>
        <p>{t('legal.data.storage')}</p>
        <p>{t('legal.data.host')}</p>
        <p>{t('legal.data.transfer')}</p>
        <p>
          <RichText
            text={t('legal.data.transferSafeguards')}
            tags={HOST_SAFEGUARDS_TAGS}
          />
        </p>
        <p>
          <HostPolicyLink href={HOST_PRIVACY_POLICY_URL}>
            {t('legal.data.hostPolicy')}
          </HostPolicyLink>
        </p>
        <p>{t('legal.data.emails')}</p>
        <p>{t('legal.data.emailsProcessing')}</p>
        <p>
          <RichText
            text={t('legal.data.emailsSafeguards')}
            tags={{
              link: <SentenceLink href={getMailboxPrivacyContactUrl(i18n.resolvedLanguage)} />,
            }}
          />
        </p>
        <p>{t('legal.data.rights')}</p>
      </LegalSection>
    </LegalPage>
  );
};

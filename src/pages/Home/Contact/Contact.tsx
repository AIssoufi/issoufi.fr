import { useTranslation } from 'react-i18next';

import ActionLink from '../../../components/ActionLink/index.ts';
import {
  CONTACT_EMAIL,
  CONTACT_EMAIL_URL,
  GITHUB_PROFILE_URL,
  LINKEDIN_PROFILE_URL,
} from '../../../constants/profiles.ts';
import { getCvUrl } from '../../../utils/cv.ts';
import { followPointer } from '../../../utils/spotlight.ts';
import Section from '../Section/index.ts';
import { Actions, Email, Intro, Panel } from './Contact.styled.ts';

/**
 * Contact section of the home page, the last one: in a panel with a faint dot pattern, an
 * invitation to write, the email address in large letters underlined in the accent, which opens
 * the mail app of the visitor, then buttons that open the GitHub and LinkedIn profiles and the CV
 * in the language of the page, each in a new tab.
 */
const Contact = () => {
  const { t, i18n } = useTranslation();

  return (
    <Section id="contact">
      <Panel onPointerMove={followPointer}>
        <Intro>{t('contact.intro')}</Intro>
        <Email href={CONTACT_EMAIL_URL}>{CONTACT_EMAIL}</Email>
        <Actions>
          <ActionLink
            href={GITHUB_PROFILE_URL}
            opensNewTab
          >
            {t('profiles.github')}
          </ActionLink>
          <ActionLink
            href={LINKEDIN_PROFILE_URL}
            opensNewTab
          >
            {t('profiles.linkedIn')}
          </ActionLink>
          <ActionLink
            href={getCvUrl(i18n.resolvedLanguage)}
            opensNewTab
          >
            {t('cv.short')}
          </ActionLink>
        </Actions>
      </Panel>
    </Section>
  );
};

export default Contact;

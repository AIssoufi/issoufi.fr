import { useTranslation } from 'react-i18next';

import { CONTACT_EMAIL, CONTACT_EMAIL_URL } from '../../../constants/profiles.ts';
import { followPointer } from '../../../utils/spotlight.ts';
import Section from '../Section/index.ts';
import { EmailRow, Email, Intro, Panel } from './Contact.styled.ts';
import CopyEmailButton from './CopyEmailButton/index.ts';

/**
 * Contact section of the home page, the last one: in a panel with a faint dot pattern, an
 * invitation to write, then the email address in large letters underlined in the accent, which
 * opens the mail app of the visitor, with a button beside it that copies the address. The GitHub
 * and LinkedIn profiles and the CV are in the header, on every page.
 */
const Contact = () => {
  const { t } = useTranslation();

  return (
    <Section id="contact">
      <Panel onPointerMove={followPointer}>
        <Intro>{t('contact.intro')}</Intro>
        <EmailRow>
          <Email href={CONTACT_EMAIL_URL}>{CONTACT_EMAIL}</Email>
          <CopyEmailButton email={CONTACT_EMAIL} />
        </EmailRow>
      </Panel>
    </Section>
  );
};

export default Contact;

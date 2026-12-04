import { useTranslation } from 'react-i18next';

import ActionLink from '../../../components/ActionLink/index.ts';
import { GITHUB_PROFILE_URL, LINKEDIN_PROFILE_URL } from '../../../constants/profiles.ts';
import { getCvUrl } from '../../../utils/cv.ts';
import { CvLink, Wrapper } from './Actions.styled.ts';

/** Props of {@link Actions}. */
interface ActionsProps {
  /** Class name, so that a parent can place the buttons with `styled(Actions)`. */
  className?: string;
}

/**
 * Main actions of the site, at the bottom of the left column on desktop and under the identity
 * below: a lime button that downloads the CV in the language of the page, then outlined buttons
 * that open the GitHub and LinkedIn profiles in a new tab. On a phone, the CV button takes the
 * whole width, and the two profiles share the next row.
 */
const Actions = ({ className }: ActionsProps) => {
  const { t, i18n } = useTranslation();

  return (
    <Wrapper className={className}>
      <CvLink
        href={getCvUrl(i18n.resolvedLanguage)}
        variant="primary"
        download
      >
        {t('cv.download')}
      </CvLink>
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
    </Wrapper>
  );
};

export default Actions;

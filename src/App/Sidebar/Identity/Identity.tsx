import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';

import RichText from '../../../components/RichText/index.ts';
import { IDENTITY_TECHNOLOGIES } from './constants.ts';
import {
  Accent,
  Dot,
  Interest,
  Location,
  LocationRow,
  LogoAndLocation,
  Name,
  Technologies,
  Title,
} from './Identity.styled.ts';
import Logo from './Logo/index.ts';

/** Props of {@link Identity}. */
interface IdentityProps {
  /** Class name, so that a parent can place the block with `styled(Identity)`. */
  className?: string;
  /**
   * Element shown at the end of the row of the logo and the location badge, such as the language
   * toggle. They stand alone when it is missing.
   */
  besideLocation?: ReactNode;
}

/** Elements of the tags of the job title: `<accent>` in the accent. */
const TITLE_TAGS = { accent: <Accent /> };

/**
 * Who the site is about, at the top of the left column on desktop and of the page below: the logo
 * (see `Logo`) and a badge with the city behind an accent dot, and what a parent puts at the end of
 * their row, the name in large letters, the job title with its last word in the accent, the
 * sentence on the jobs that interest him, which the CV writes too, and the three main technologies
 * in outlined tags.
 *
 * The name is a paragraph, not a heading: it shows on every page, whose own `h1` names what the
 * page holds (see `Page`). The logo and the dot are decorations, hidden from screen readers.
 */
const Identity = ({ className, besideLocation }: IdentityProps) => {
  const { t } = useTranslation();

  return (
    <div className={className}>
      <LocationRow>
        <LogoAndLocation>
          <Logo />
          <Location>
            <Dot aria-hidden="true" />
            {t('identity.location')}
          </Location>
        </LogoAndLocation>
        {besideLocation}
      </LocationRow>
      <Name>{t('identity.name')}</Name>
      <Title>
        <RichText
          text={t('identity.title')}
          tags={TITLE_TAGS}
        />
      </Title>
      <Interest>{t('identity.interest')}</Interest>
      <Technologies
        tags={IDENTITY_TECHNOLOGIES}
        variant="outline"
        label={t('identity.technologies')}
      />
    </div>
  );
};

export default Identity;

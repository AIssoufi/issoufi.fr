import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';

import RichText from '../../../components/RichText/index.ts';
import VisuallyHidden from '../../../components/VisuallyHidden/index.ts';
import { HOME_PAGE } from '../../../utils/pages.ts';
import { IDENTITY_TECHNOLOGIES } from './constants.ts';
import {
  Accent,
  Dot,
  HomeLink,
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
  /**
   * Whether the logo is a link to the home page, as on every page but the home page itself, where
   * it would lead nowhere. Such a link needs a router.
   * @default false
   */
  isLogoLink?: boolean;
}

/** Elements of the tags of the job title: `<accent>` in the accent. */
const TITLE_TAGS = { accent: <Accent /> };

/**
 * Who the site is about, at the top of the left column on desktop and of the page below: the logo
 * (see `Logo`) and a badge with the city behind an accent dot, and what a parent puts at the end of
 * their row, the name in large letters, the job title with its last word in the accent, and the
 * three main technologies in outlined tags.
 *
 * The name is a paragraph, not a heading: it shows on every page, whose own `h1` names what the
 * page holds (see `Page`). The logo and the dot are decorations, hidden from screen readers,
 * which read where the logo leads when it is a link.
 */
const Identity = ({ className, besideLocation, isLogoLink = false }: IdentityProps) => {
  const { t } = useTranslation();

  return (
    <div className={className}>
      <LocationRow>
        <LogoAndLocation>
          {isLogoLink ? (
            <HomeLink to={HOME_PAGE.path}>
              <Logo />
              <VisuallyHidden>{t('identity.home')}</VisuallyHidden>
            </HomeLink>
          ) : (
            <Logo />
          )}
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
      <Technologies
        tags={IDENTITY_TECHNOLOGIES}
        variant="outline"
        label={t('identity.technologies')}
      />
    </div>
  );
};

export default Identity;

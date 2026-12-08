import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';

import RichText from '../../../components/RichText/index.ts';
import { IDENTITY_TECHNOLOGIES } from './constants.ts';
import {
  Accent,
  Dot,
  Location,
  LocationRow,
  Name,
  Technologies,
  Title,
} from './Identity.styled.ts';

/** Props of {@link Identity}. */
interface IdentityProps {
  /** Class name, so that a parent can place the block with `styled(Identity)`. */
  className?: string;
  /**
   * Element shown at the end of the row of the location badge, such as the language toggle. The
   * badge stands alone when it is missing.
   */
  besideLocation?: ReactNode;
}

/** Elements of the tags of the job title: `<accent>` in the accent. */
const TITLE_TAGS = { accent: <Accent /> };

/**
 * Who the site is about, at the top of the left column on desktop and of the page below: a badge
 * with the city behind an accent dot, and what a parent puts at the end of its row, the name in
 * large letters, the job title with its last word in the accent, and the three main technologies
 * in outlined tags.
 *
 * The name is a paragraph, not a heading: it shows on every page, whose own `h1` names what the
 * page holds (see `Page`). The dot is a decoration, hidden from screen readers.
 */
const Identity = ({ className, besideLocation }: IdentityProps) => {
  const { t } = useTranslation();

  return (
    <div className={className}>
      <LocationRow>
        <Location>
          <Dot aria-hidden="true" />
          {t('identity.location')}
        </Location>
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

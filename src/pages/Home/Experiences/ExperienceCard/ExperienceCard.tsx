import { useTranslation } from 'react-i18next';

import { followPointer } from '../../../../utils/spotlight.ts';
import { isNonBlankString } from '../../../../utils/strings.ts';
import {
  Badge,
  Card,
  Company,
  Meta,
  Period,
  Technologies,
  Text,
  Title,
} from './ExperienceCard.styled.ts';

/**
 * Dot between the company and the job in the title, which screen readers skip. The no-break space
 * before it keeps it at the end of the company, never at the start of a line.
 */
const TITLE_SEPARATOR = '\u00a0·';

/** Props of {@link ExperienceCard}. */
interface ExperienceCardProps {
  /** Title of the job, such as "Développeur fullstack senior". */
  title?: string;
  /** Name of the company, which comes first in the accent, then a dot and the title. */
  company?: string;
  /** Short description of the job. Left out when blank. */
  text?: string;
  /** Years of the job, such as "2019 à 2021", at the top of the card. Left out when blank. */
  period?: string;
  /**
   * Whether this is the current job: an accent border, its period in the main text color and an
   * "En poste" badge on the right of its period.
   * @default false
   */
  isCurrent?: boolean;
  /**
   * Whether the job is an earlier one that the toggle of the section hides. It still shows
   * without JavaScript, which could not show it.
   * @default false
   */
  isFolded?: boolean;
  /** Technologies of the job, as tags under the text. No row is drawn without any. */
  technologies?: readonly string[];
}

/**
 * Card of a job in the experiences section, an item of its list: its years in the mono font, with
 * the "En poste" badge on their right for the current job, then its company and its title, its
 * short description and its technologies. The border of the card lightens under a pointer that
 * hovers it.
 */
const ExperienceCard = ({
  title,
  company,
  text,
  period,
  isCurrent = false,
  isFolded = false,
  technologies,
}: ExperienceCardProps) => {
  const { t } = useTranslation();
  const hasPeriod = isNonBlankString(period);
  const hasCompany = isNonBlankString(company);
  const hasTitle = isNonBlankString(title);
  const hasMetaRow = hasPeriod || isCurrent;
  const hasSeparator = hasCompany && hasTitle;

  return (
    <Card
      $isCurrent={isCurrent}
      $isFolded={isFolded}
      onPointerMove={followPointer}
    >
      {hasMetaRow && (
        <Meta>
          {hasPeriod && <Period $isCurrent={isCurrent}>{period}</Period>}
          {isCurrent && <Badge>{t('experiences.current')}</Badge>}
        </Meta>
      )}
      <Title>
        {hasCompany && <Company>{company}</Company>}
        {hasSeparator && (
          <>
            <span aria-hidden="true">{TITLE_SEPARATOR}</span>{' '}
          </>
        )}
        {title}
      </Title>
      {isNonBlankString(text) && <Text>{text}</Text>}
      <Technologies
        tags={technologies}
        label={t('experiences.technologies')}
      />
    </Card>
  );
};

export default ExperienceCard;

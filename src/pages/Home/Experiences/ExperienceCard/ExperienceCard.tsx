import { useTranslation } from 'react-i18next';

import { followPointer } from '../../../../utils/spotlight.ts';
import { isNonBlankString } from '../../../../utils/strings.ts';
import {
  Badge,
  Body,
  Card,
  Company,
  Period,
  Technologies,
  Text,
  Title,
} from './ExperienceCard.styled.ts';

/** Props of {@link ExperienceCard}. */
interface ExperienceCardProps {
  /** Title of the job, such as "Développeur fullstack senior". */
  title?: string;
  /** Name of the company, which follows the title in the accent, after a dot. */
  company?: string;
  /** Short description of the job. Left out when blank. */
  text?: string;
  /**
   * Years of the job, such as "2019 à 2021", in the column before the text. Left out when
   * blank.
   */
  period?: string;
  /**
   * Whether this is the current job: an accent border, its period in the main text color and an
   * "En poste" badge after its title.
   * @default false
   */
  isCurrent?: boolean;
  /** Technologies of the job, as tags under the text. No row is drawn without any. */
  technologies?: readonly string[];
}

/**
 * Card of a job in the experiences section, an item of its list: its years in the mono font, then
 * its title with its company and its short description, then its technologies. The years stand
 * above the rest on a phone, in a column on their left from the `tablet` breakpoint. The border of
 * the card lightens under a pointer that hovers it.
 */
const ExperienceCard = ({
  title,
  company,
  text,
  period,
  isCurrent = false,
  technologies,
}: ExperienceCardProps) => {
  const { t } = useTranslation();

  return (
    <Card
      $isCurrent={isCurrent}
      onPointerMove={followPointer}
    >
      {isNonBlankString(period) && <Period $isCurrent={isCurrent}>{period}</Period>}
      <Body>
        <Title>
          {title}
          {isNonBlankString(company) && (
            <>
              {' '}
              <Company>{company}</Company>
            </>
          )}
          {isCurrent && (
            <>
              {' '}
              <Badge>{t('experiences.current')}</Badge>
            </>
          )}
        </Title>
        {isNonBlankString(text) && <Text>{text}</Text>}
        <Technologies
          tags={technologies}
          label={t('experiences.technologies')}
        />
      </Body>
    </Card>
  );
};

export default ExperienceCard;

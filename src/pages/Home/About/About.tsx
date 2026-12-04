import { Trans, useTranslation } from 'react-i18next';

import { useToday } from '../../../hooks/useToday/index.ts';
import { getYearsOfExperience } from '../../../utils/career.ts';
import Section from '../Section/index.ts';
import { Accent, Highlight, Lead, Paragraph } from './About.styled.ts';

/** Elements of the tags of the texts: `<accent>` in the accent, `<highlight>` in the main text. */
const TEXT_TAGS = { accent: <Accent />, highlight: <Highlight /> };

/**
 * About section of the home page: a large lead line, then three paragraphs in the secondary text
 * color, with a few words in the main one. The years of React count from 2017 to the month of the
 * build in the page that the build renders, and to the date of the visitor once hydrated (see
 * `useToday`), so they move on each year without a hydration mismatch.
 */
const About = () => {
  const { t } = useTranslation();
  const yearsOfExperience = getYearsOfExperience(useToday());

  return (
    <Section id="about">
      <Lead>
        <Trans
          i18nKey="about.lead"
          components={TEXT_TAGS}
        />
      </Lead>
      <Paragraph>
        <Trans
          i18nKey="about.discovery"
          count={yearsOfExperience}
          components={TEXT_TAGS}
        />
      </Paragraph>
      <Paragraph>{t('about.react')}</Paragraph>
      <Paragraph>
        <Trans
          i18nKey="about.ai"
          components={TEXT_TAGS}
        />
      </Paragraph>
    </Section>
  );
};

export default About;

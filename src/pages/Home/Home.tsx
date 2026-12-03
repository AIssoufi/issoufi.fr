import { Fragment, useRef } from 'react';
import { useTranslation } from 'react-i18next';

import LocalizedLink from '../../components/LocalizedLink/index.ts';
import { HOME_PAGE } from '../../utils/pages.ts';
import { ParticleField } from './ParticleField/index.ts';
import { SplitWords } from './SplitWords/index.ts';
import { NON_BREAKING_SPACE } from './SplitWords/constants.ts';
import { HERO_TECHNOLOGIES, TECHNOLOGY_SEPARATOR } from './constants.ts';
import { useCursorFollower } from './hooks/useCursorFollower/index.ts';
import { useMagneticHover } from './hooks/useMagneticHover/index.ts';
import { useParallax } from './hooks/useParallax/index.ts';
import {
  Btn,
  ButtonContainer,
  Content,
  CursorGlow,
  HomePage,
  Intro,
  JobTitleLine,
  MagneticWrapper,
  NoWrap,
  Separator,
  StackLine,
  Subtitle,
  Title,
} from './Home.styled.ts';

/**
 * Home page: the animated job title, the line of its main technologies and the subtitle, with
 * links to the projects and experiences pages, over a particle background. A glow follows the
 * cursor, the content shifts slightly with it, and the buttons are pulled toward it; a tap moves
 * none of them, since a finger hovers nothing. Listeners and animation frames are removed on
 * unmount. The links lead to the pages in the language of the current URL. Must be rendered inside
 * a router.
 */
export const Home = () => {
  const { t } = useTranslation();
  const contentRef = useRef<HTMLDivElement>(null);
  const cursorRef = useRef<HTMLDivElement>(null);
  const magneticHover = useMagneticHover();

  useCursorFollower(cursorRef);
  useParallax(contentRef);

  const jobTitle = t('home.title1');
  // The technologies continue the shimmer sequence of the job title's words
  const jobTitleWordCount = jobTitle.split(' ').length;

  return (
    <HomePage backgroundPhoto={HOME_PAGE.backgroundPhoto}>
      <ParticleField />
      <CursorGlow ref={cursorRef} />
      <Content ref={contentRef}>
        <Intro>
          <Title>
            <JobTitleLine>
              <SplitWords startIndex={0}>{jobTitle}</SplitWords>
            </JobTitleLine>
            <StackLine>
              {HERO_TECHNOLOGIES.map((technology, index) => {
                const isLast = index === HERO_TECHNOLOGIES.length - 1;
                return (
                  <Fragment key={technology}>
                    {/* The browser may wrap on either side of an animated word, so the separator
                        after it stays on its line by its own style, and the space at which the
                        line may wrap comes after the separator: no line starts with a dot */}
                    <NoWrap>
                      <SplitWords startIndex={jobTitleWordCount + index}>{technology}</SplitWords>
                      {!isLast && (
                        <Separator aria-hidden="true">
                          {NON_BREAKING_SPACE}
                          {TECHNOLOGY_SEPARATOR}
                        </Separator>
                      )}
                    </NoWrap>
                    {!isLast && ' '}
                  </Fragment>
                );
              })}
            </StackLine>
          </Title>
          <Subtitle>{t('home.subtitle')}</Subtitle>
        </Intro>
        <ButtonContainer>
          <MagneticWrapper {...magneticHover}>
            <Btn
              as={LocalizedLink}
              to="/projects"
              $callToAction
            >
              {t('home.cta')}
            </Btn>
          </MagneticWrapper>
          <MagneticWrapper {...magneticHover}>
            <Btn
              as={LocalizedLink}
              to="/experiences"
            >
              {t('home.secondary')}
            </Btn>
          </MagneticWrapper>
        </ButtonContainer>
      </Content>
    </HomePage>
  );
};

import { useTranslation } from 'react-i18next';

import VisuallyHidden from '../../components/VisuallyHidden/index.ts';
import About from './About/index.ts';
import Contact from './Contact/index.ts';
import Experiences from './Experiences/index.ts';
import Projects from './Projects/index.ts';
import { HomePage } from './Home.styled.ts';

/**
 * Home page, the whole site on one page: the sections about the site owner, their projects,
 * their experiences and how to contact them, one after the other, which the menu of the header
 * scrolls to (see `HOME_SECTION_IDS`). The identity in the header shows the name and the job title
 * on screen, so the `h1` of the page, which says the same, is read by screen readers only. Must
 * be rendered inside a router.
 */
export const Home = () => {
  const { t } = useTranslation();

  return (
    <HomePage>
      <VisuallyHidden as="h1">{t('home.heading')}</VisuallyHidden>
      <About />
      <Projects />
      <Experiences />
      <Contact />
    </HomePage>
  );
};

import { useTranslation } from 'react-i18next';

import VisuallyHidden from '../../components/VisuallyHidden/index.ts';
import { PROJECTS_PAGE } from '../../utils/pages.ts';
import Project from './Project/index.ts';

import freelanceProjectsData from './.data/freelance-projects.json';
import personalProjectsData from './.data/personal-projects.json';
import { ProjectsPage } from './Projects.styled.ts';
import { translateProjects } from './utils.ts';

/**
 * Projects page: the freelance project section, which holds the client work, then the personal
 * one, with their data read from `.data/freelance-projects.json` and
 * `.data/personal-projects.json`, in the order of their files, and their names and kinds
 * translated into the language of the page, under a page title that only screen readers announce,
 * since the design shows only the section titles. Both sections open with every card shown, so
 * that a visitor sees every project without a click.
 * The first thumbnail of the freelance section, at the top of the page, downloads before the
 * others.
 */
export const Projects = () => {
  const { t } = useTranslation();

  return (
    <ProjectsPage backgroundPhoto={PROJECTS_PAGE.backgroundPhoto}>
      <VisuallyHidden as="h1">{t('projects.pageTitle')}</VisuallyHidden>
      <Project
        priority
        defaultExpanded
        title={t('projects.freelance')}
        projects={translateProjects({ projects: freelanceProjectsData.projects, t })}
      />
      <Project
        defaultExpanded
        title={t('projects.personal')}
        projects={translateProjects({ projects: personalProjectsData.projects, t })}
      />
    </ProjectsPage>
  );
};

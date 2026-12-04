import { useTranslation } from 'react-i18next';

import Section from '../Section/index.ts';
import projectsData from './.data/projects.json';
import ProjectCard from './ProjectCard/index.ts';
import { Cards } from './Projects.styled.ts';
import type { ProjectData } from './types.ts';

/** Personal projects of the section, in the order it shows them. */
const PROJECTS: ProjectData[] = projectsData.projects;

/**
 * Projects section of the home page: a card per personal project of `.data/projects.json`, in one
 * column on a phone and two from the `tablet` breakpoint.
 */
const Projects = () => {
  const { t } = useTranslation();

  return (
    <Section id="projects">
      <Cards>
        {PROJECTS.map(({ id, nameKey, typeKey, thumbnails, url, githubUrl, technologies }) => (
          <ProjectCard
            key={id}
            name={nameKey && t(`projects.names.${nameKey}`)}
            type={typeKey && t(`projects.types.${typeKey}`)}
            thumbnails={thumbnails}
            url={url}
            githubUrl={githubUrl}
            technologies={technologies}
          />
        ))}
      </Cards>
    </Section>
  );
};

export default Projects;

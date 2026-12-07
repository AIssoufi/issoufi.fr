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
 * column on a phone and two from the `tablet` breakpoint, where the featured project, the first,
 * takes a whole row.
 */
const Projects = () => {
  const { t } = useTranslation();

  return (
    <Section id="projects">
      <Cards>
        {PROJECTS.map(({ id, nameKey, typeKey, descriptionKey, ...project }) => (
          <ProjectCard
            key={id}
            name={nameKey && t(`projects.names.${nameKey}`)}
            type={typeKey && t(`projects.types.${typeKey}`)}
            description={descriptionKey && t(`projects.descriptions.${descriptionKey}`)}
            featured={project.featured}
            thumbnails={project.thumbnails}
            url={project.url}
            githubUrl={project.githubUrl}
            designSystemUrl={project.designSystemUrl}
            apiUrl={project.apiUrl}
            technologies={project.technologies}
          />
        ))}
      </Cards>
    </Section>
  );
};

export default Projects;

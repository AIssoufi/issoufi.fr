import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import Section from '../Section/index.ts';
import projectsData from './.data/projects.json';
import { DEFAULT_PROJECT_FILTER, PROJECT_LIST_ID } from './constants.ts';
import ProjectCard from './ProjectCard/index.ts';
import ProjectFilters from './ProjectFilters/index.ts';
import { Cards } from './Projects.styled.ts';
import type { ProjectData, ProjectFilter } from './types.ts';
import { matchesProjectFilter } from './utils.ts';

/** Personal projects of the section, in the order it shows them. */
const PROJECTS: ProjectData[] = projectsData.projects;

/**
 * Projects section of the home page: a card per personal project of `.data/projects.json`, in one
 * column on a phone and two from the `tablet` breakpoint, where the featured project, the first,
 * takes a whole row. Toggle buttons above the cards show only the projects with a design system
 * or an API; the build renders every card, with "Tout" pressed.
 */
const Projects = () => {
  const { t } = useTranslation();
  const [filter, setFilter] = useState<ProjectFilter>(DEFAULT_PROJECT_FILTER);
  const shownProjects = PROJECTS.filter(project => matchesProjectFilter({ project, filter }));

  return (
    <Section id="projects">
      <ProjectFilters
        projects={PROJECTS}
        selected={filter}
        controls={PROJECT_LIST_ID}
        onSelect={setFilter}
      />
      <Cards id={PROJECT_LIST_ID}>
        {shownProjects.map(({ id, nameKey, typeKey, descriptionKey, ...project }) => (
          <ProjectCard
            key={id}
            name={nameKey && t(`projects.names.${nameKey}`)}
            type={typeKey && t(`projects.types.${typeKey}`)}
            description={descriptionKey && t(`projects.descriptions.${descriptionKey}`)}
            featured={project.featured}
            thumbnails={project.thumbnails}
            animations={project.animations}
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

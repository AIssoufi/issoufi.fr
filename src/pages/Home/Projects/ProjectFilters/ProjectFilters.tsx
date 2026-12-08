import { useTranslation } from 'react-i18next';

import VisuallyHidden from '../../../../components/VisuallyHidden/index.ts';
import { DEFAULT_PROJECT_FILTER, PROJECT_FILTERS } from '../constants.ts';
import type { ProjectData, ProjectFilter } from '../types.ts';
import { countProjects } from '../utils.ts';
import { Count, FilterButton, Group } from './ProjectFilters.styled.ts';

/** Props of {@link ProjectFilters}. */
interface ProjectFiltersProps {
  /** Projects of the section, which each button counts. Every count is 0 without them. */
  projects?: ProjectData[];
  /**
   * Filter whose button is pressed.
   * @default DEFAULT_PROJECT_FILTER
   */
  selected?: ProjectFilter;
  /** Id of the list of the cards that the buttons filter. */
  controls?: string;
  /** Called with the filter of the button that the visitor presses. */
  onSelect?: (filter: ProjectFilter) => void;
}

/**
 * Toggle buttons above the project cards: "Tout", "Design system" and "API", each followed by its
 * number of projects, one of them pressed. A screen reader hears the name of the group, then each
 * button with its count in words ("Tout, 5 projets") and whether it is pressed. Without
 * JavaScript, which they need, they hide, and every card shows.
 */
const ProjectFilters = ({
  projects,
  selected = DEFAULT_PROJECT_FILTER,
  controls,
  onSelect,
}: ProjectFiltersProps) => {
  const { t } = useTranslation();

  return (
    <Group
      role="group"
      aria-label={t('projects.filters.label')}
    >
      {PROJECT_FILTERS.map(filter => {
        const count = countProjects({ projects, filter });
        return (
          <FilterButton
            key={filter}
            type="button"
            aria-pressed={filter === selected}
            aria-controls={controls}
            onClick={() => onSelect?.(filter)}
          >
            {/* The count follows the name in words for screen readers, the figure for the eyes. Its
                text starts with a comma, which marks a pause after the name ("Tout, 5 projets") */}
            <span>
              {t(`projects.filters.${filter}`)}
              <VisuallyHidden>{t('projects.filters.count', { count })}</VisuallyHidden>
            </span>
            <Count aria-hidden="true">{count}</Count>
          </FilterButton>
        );
      })}
    </Group>
  );
};

export default ProjectFilters;

import { isNonBlankString } from '../../../utils/strings.ts';
import { DEFAULT_PROJECT_FILTER, FILTER_ADDRESS_FIELDS } from './constants.ts';
import type { ProjectData } from './types.ts';

/** Parameters of {@link matchesProjectFilter}. */
interface MatchesProjectFilterParams {
  /** Project to check, as `.data/projects.json` stores it. */
  project?: unknown;
  /**
   * Filter that the project must match.
   * @default DEFAULT_PROJECT_FILTER
   */
  filter?: unknown;
}

/** Parameters of {@link countProjects}. */
interface CountProjectsParams {
  /** Projects to count, as `.data/projects.json` stores them. */
  projects?: unknown;
  /**
   * Filter that a counted project matches.
   * @default DEFAULT_PROJECT_FILTER
   */
  filter?: unknown;
}

/** Whether a value is a filter that keeps only the projects with an address of its kind. */
const isAddressFilter = (filter: unknown): filter is keyof typeof FILTER_ADDRESS_FIELDS =>
  typeof filter === 'string' && Object.hasOwn(FILTER_ADDRESS_FIELDS, filter);

/**
 * Tells whether a project shows under a filter: `all` shows every project, `designSystem` those
 * with a design system address, and `api` those with an API address. A filter that is not one of
 * `PROJECT_FILTERS` hides nothing, as `all`, and a value that is not a project never shows.
 *
 * @returns Whether the project matches the filter.
 *
 * @example
 * matchesProjectFilter({ project: { apiUrl: 'https://…' }, filter: 'api' }); // true
 * matchesProjectFilter({ project: { apiUrl: '' }, filter: 'api' }); // false
 */
export function matchesProjectFilter({
  project,
  filter = DEFAULT_PROJECT_FILTER,
}: MatchesProjectFilterParams = {}): boolean {
  const isProject = typeof project === 'object' && project !== null && !Array.isArray(project);
  if (!isProject) {
    return false;
  }
  if (!isAddressFilter(filter)) {
    return true;
  }
  const address = (project as Partial<ProjectData>)[FILTER_ADDRESS_FIELDS[filter]];
  return isNonBlankString(address);
}

/**
 * Counts the projects that show under a filter, the number that its button gives.
 *
 * @returns Number of the projects that match the filter, 0 when `projects` is not a list.
 *
 * @example
 * countProjects({ projects: [{ apiUrl: 'https://…' }, {}], filter: 'api' }); // 1
 * countProjects({ projects: [{ apiUrl: 'https://…' }, {}] }); // 2
 */
export function countProjects({ projects, filter }: CountProjectsParams = {}): number {
  if (!Array.isArray(projects)) {
    return 0;
  }
  return projects.filter(project => matchesProjectFilter({ project, filter })).length;
}

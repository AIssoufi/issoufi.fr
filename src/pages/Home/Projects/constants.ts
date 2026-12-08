import type { ProjectData, ProjectFilter } from './types.ts';

/**
 * Filters of the projects section, in the order of their buttons: every project, those that have
 * a design system address, and those that have an API address.
 */
export const PROJECT_FILTERS = ['all', 'designSystem', 'api'] as const;

/** Filter pressed when the page loads, and without JavaScript: every project shows. */
export const DEFAULT_PROJECT_FILTER = 'all' satisfies (typeof PROJECT_FILTERS)[number];

/**
 * Field of a project whose address puts it under each filter but `all`: a project shows under
 * "Design system" when it has a design system address, as its card then shows that button.
 */
export const FILTER_ADDRESS_FIELDS = {
  designSystem: 'designSystemUrl',
  api: 'apiUrl',
} as const satisfies Record<Exclude<ProjectFilter, 'all'>, keyof ProjectData>;

/** Id of the list of the project cards, which the filter buttons control. */
export const PROJECT_LIST_ID = 'project-list';

import type { HomeSectionId } from '../constants/sections.ts';
import { HOME_SECTION_IDS, SECTION_NUMBER_DIGITS } from '../constants/sections.ts';

/**
 * Writes the number of a section of the home page, which its title and its link in the section
 * menu show: its place, counted from one, padded with zeros to {@link SECTION_NUMBER_DIGITS}.
 *
 * @param id - Id of the section.
 * @returns An empty string for an id of no section of the home page, as the data could give one.
 *
 * @example
 * formatSectionNumber('about'); // '01'
 * formatSectionNumber('contact'); // '04'
 */
export function formatSectionNumber(id?: unknown): string {
  const index = HOME_SECTION_IDS.indexOf(id as HomeSectionId);
  if (index === -1) return '';

  return String(index + 1).padStart(SECTION_NUMBER_DIGITS, '0');
}

/**
 * Tells whether a value is the id of a section of the home page, such as the fragment of a URL
 * without its `#`.
 *
 * @param value - Any value.
 * @returns `true` for an id of {@link HOME_SECTION_IDS} only, with its exact case.
 *
 * @example
 * isHomeSectionId('projects'); // true
 * isHomeSectionId('Projects'); // false
 */
export const isHomeSectionId = (value: unknown): value is HomeSectionId =>
  HOME_SECTION_IDS.includes(value as HomeSectionId);

import { useEffect, useState } from 'react';

import { ACTIVE_SECTION_ROOT_MARGIN, LAST_SECTION_VISIBLE_RATIO } from './constants.ts';
import { getActiveSectionId } from './utils.ts';

/** Parameters of {@link useActiveSection}. */
interface UseActiveSectionParams {
  /**
   * Ids of the sections to watch, in the order of the page. Keep the same array between renders,
   * such as a constant: a new one watches them again.
   */
  ids: readonly string[];
  /**
   * Whether the page holds the sections, as the home page does: on another page, no section is
   * current. @default true
   */
  isEnabled?: boolean;
}

/** Elements of the page with each of the ids, in their order, leaving out the missing ones. */
const findSections = (ids: readonly string[]): HTMLElement[] =>
  ids.map(id => document.getElementById(id)).filter(section => section !== null);

/**
 * Tells which section of the page the visitor is reading, so that the section menu marks its
 * link: the first one with a part in the top 40 % of the screen, or the last one once it shows
 * whole (see {@link getActiveSectionId}). Two `IntersectionObserver`s watch the sections while
 * the page scrolls, with no listener of the scroll itself, and stop on unmount or when `ids` or
 * `isEnabled` change.
 *
 * The first section is current on the first render, as in the page that the build renders, so the
 * browser hydrates the same menu; the observers then tell the section of the scroll, as of a page
 * opened at the fragment of another section. A browser without `IntersectionObserver` keeps the
 * first one.
 *
 * @returns The id of the current section, `undefined` while disabled or without sections.
 *
 * @example
 * const activeId = useActiveSection({ ids: HOME_SECTION_IDS, isEnabled: isHomePage });
 */
export function useActiveSection({
  ids,
  isEnabled = true,
}: UseActiveSectionParams): string | undefined {
  const [activeId, setActiveId] = useState<string | undefined>(ids[0]);

  useEffect(() => {
    if (!isEnabled || typeof IntersectionObserver === 'undefined') return undefined;

    const sections = findSections(ids);
    const lastSection = sections.at(-1);
    if (!lastSection) return undefined;

    const idsInBand = new Set<string>();
    let isLastSectionVisible = false;
    const update = () =>
      setActiveId(previousId =>
        getActiveSectionId({ ids, idsInBand, isLastSectionVisible, previousId }),
      );

    const bandObserver = new IntersectionObserver(
      entries => {
        entries.forEach(({ target, isIntersecting }) => {
          if (isIntersecting) idsInBand.add(target.id);
          else idsInBand.delete(target.id);
        });
        update();
      },
      { rootMargin: ACTIVE_SECTION_ROOT_MARGIN },
    );
    const lastSectionObserver = new IntersectionObserver(
      entries => {
        isLastSectionVisible = entries.some(({ isIntersecting }) => isIntersecting);
        update();
      },
      { threshold: LAST_SECTION_VISIBLE_RATIO },
    );
    sections.forEach(section => bandObserver.observe(section));
    lastSectionObserver.observe(lastSection);

    return () => {
      bandObserver.disconnect();
      lastSectionObserver.disconnect();
    };
  }, [ids, isEnabled]);

  return isEnabled ? activeId : undefined;
}

/** Parameters of {@link getActiveSectionId}. */
interface GetActiveSectionIdParams {
  /** Ids of the sections, in the order of the page. */
  ids: readonly string[];
  /** Ids of the sections with a part in the band at the top of the screen, in any order. */
  idsInBand?: ReadonlySet<string>;
  /** Whether the whole last section shows, as at the end of the page. @default false */
  isLastSectionVisible?: boolean;
  /** Id of the section that was current, kept while no section is in the band. */
  previousId?: string;
}

/**
 * Picks the section that the menu marks as current while the page scrolls: the last one once it
 * shows whole, since the end of the page may never bring it to the top; otherwise the first one of
 * the page in the band at the top of the screen; otherwise, as between two sections, the one that
 * was current.
 *
 * @returns The id of the current section, or `previousId`, which may be `undefined`.
 *
 * @example
 * const ids = ['about', 'experiences', 'projects', 'contact'];
 * getActiveSectionId({ ids, idsInBand: new Set(['projects', 'experiences']) }); // 'experiences'
 * getActiveSectionId({ ids, idsInBand: new Set(['projects']), isLastSectionVisible: true });
 * // 'contact'
 */
export function getActiveSectionId({
  ids,
  idsInBand,
  isLastSectionVisible = false,
  previousId,
}: GetActiveSectionIdParams): string | undefined {
  const lastId = ids.at(-1);
  if (isLastSectionVisible && lastId !== undefined) return lastId;

  return ids.find(id => idsInBand?.has(id)) ?? previousId;
}

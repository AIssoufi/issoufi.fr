import type { Page } from '@playwright/test';

import {
  SECTION_TOGGLE_BUTTON_NAME,
  SHOW_ALL_BUTTON_NAME,
  SHOW_LESS_BUTTON_NAME,
} from './constants.ts';
import { waitForReactTakeover } from './loading.ts';

/** Page of a browser test. Only its `getByRole` is used, so the tests can pass a fake one. */
type ProjectsPage = Pick<Page, 'getByRole'>;

/** Page of a browser test that {@link foldFirstProjectSection} folds a section of. */
type FoldingPage = Pick<Page, 'getByRole' | 'waitForFunction'>;

/**
 * Folds the first section of the Projects page, in either language, into one row of cards with
 * its arrows and "Show all": the sections open with every card shown, which renders no arrows.
 * Waits until React has taken over the page, since the build renders "Show less" before the chunk
 * of the page loads, and a click on it does nothing until then.
 *
 * @param page - Page of the test, open on the Projects page with every section open.
 * @returns Once the first "Show less" is clicked. Rejects when React does not take over the page,
 * or the page shows no "Show less", before the test times out.
 *
 * @example
 * await page.goto('/projects');
 * await foldFirstProjectSection(page);
 */
export const foldFirstProjectSection = async (page: FoldingPage): Promise<void> => {
  await waitForReactTakeover(page);
  await page.getByRole('button', { name: SHOW_LESS_BUTTON_NAME }).first().click();
};

/**
 * Shows every project of the Projects page, in either language: waits until its chunk shows the
 * buttons that fold or unfold its sections, then clicks the first "Show all" left until none is,
 * since a clicked one becomes "Show less". The sections open with every card shown, so it clicks
 * only those that the test folded.
 *
 * @param page - Page of the test, open on the Projects page.
 * @returns Once no "Show all" button is left. Rejects when the page shows no section button before
 * the test times out.
 *
 * @example
 * await page.goto('/projects');
 * await showAllProjects(page);
 */
export const showAllProjects = async (page: ProjectsPage): Promise<void> => {
  await page.getByRole('button', { name: SECTION_TOGGLE_BUTTON_NAME }).first().waitFor();
  const showAllButtons = page.getByRole('button', { name: SHOW_ALL_BUTTON_NAME });
  while ((await showAllButtons.count()) > 0) await showAllButtons.first().click();
};

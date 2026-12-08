import { expect, type Page, test } from '@playwright/test';

import { fr } from '../src/i18n/fr.ts';
import projectsData from '../src/pages/Home/Projects/.data/projects.json' with { type: 'json' };
import {
  HOME_ROUTE,
  NO_SCRIPT_SCREENS,
  PROJECT_CARD_SELECTOR,
  PROJECT_FILTER_SCREEN_WIDTHS_PX,
  SCREEN_HEIGHT_PX,
} from './constants.ts';
import { waitForReactTakeover } from './loading.ts';

/** Number of the projects of the section, which "Tout" shows. */
const PROJECT_COUNT = projectsData.projects.length;

/** Names of the projects that the page shows, in the order of their cards. */
const getShownNames = (page: Page) =>
  page.locator(`${PROJECT_CARD_SELECTOR}:visible h3`).allTextContents();

/** The group of the filter buttons, above the cards, found even when it is hidden. */
const getFilterGroup = (page: Page) =>
  page.getByRole('group', { name: fr.projects.filters.label, includeHidden: true });

/** Parameters of {@link getFilter}. */
interface GetFilterParams {
  /** Page of the test, open on the home page. */
  page: Page;
  /** Start of the name of the button, such as `API`. */
  label: string;
}

/**
 * The filter button whose name starts with a label, such as `API`, then its count after a comma.
 * Browsers put a space before the count, a text hidden out of the flow ("API , 2 projets"), which
 * a screen reader does not say before a comma (ISF-590-E1).
 */
const getFilter = ({ page, label }: GetFilterParams) =>
  getFilterGroup(page).getByRole('button', { name: new RegExp(`^${label} ?, \\d`) });

test.use({ reducedMotion: 'reduce' });

for (const width of PROJECT_FILTER_SCREEN_WIDTHS_PX) {
  test.describe(`on a ${width} px wide screen`, () => {
    test.use({ viewport: { width, height: SCREEN_HEIGHT_PX } });

    test('a filter shows only its projects, and "Tout" brings them all back', async ({ page }) => {
      await page.goto(HOME_ROUTE);
      await waitForReactTakeover(page);
      const { all, designSystem, api } = fr.projects.filters;

      await expect(page.locator(`${PROJECT_CARD_SELECTOR}:visible`)).toHaveCount(PROJECT_COUNT);
      await expect(getFilter({ page, label: all })).toHaveAttribute('aria-pressed', 'true');

      await getFilter({ page, label: designSystem }).click();

      await expect.poll(() => getShownNames(page)).toEqual(['Fanal']);
      await expect(getFilter({ page, label: designSystem })).toHaveAttribute(
        'aria-pressed',
        'true',
      );
      await expect(getFilter({ page, label: all })).toHaveAttribute('aria-pressed', 'false');

      await getFilter({ page, label: api }).click();

      await expect.poll(() => getShownNames(page)).toEqual(['Fanal', 'Puissance 4']);

      await getFilter({ page, label: all }).click();

      await expect(page.locator(`${PROJECT_CARD_SELECTOR}:visible`)).toHaveCount(PROJECT_COUNT);
    });
  });
}

test('the keyboard presses a filter with the space bar and the enter key', async ({ page }) => {
  await page.goto(HOME_ROUTE);
  await waitForReactTakeover(page);
  const { all, api } = fr.projects.filters;

  await getFilter({ page, label: api }).focus();
  await page.keyboard.press('Space');

  await expect(getFilter({ page, label: api })).toHaveAttribute('aria-pressed', 'true');
  await expect.poll(() => getShownNames(page)).toEqual(['Fanal', 'Puissance 4']);

  await getFilter({ page, label: all }).focus();
  await page.keyboard.press('Enter');

  await expect(getFilter({ page, label: all })).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator(`${PROJECT_CARD_SELECTOR}:visible`)).toHaveCount(PROJECT_COUNT);
});

test.describe('with JavaScript off', () => {
  // The build renders the buttons, which nothing could run: the page shows every card without them
  test.use({ javaScriptEnabled: false });

  for (const { width, height } of NO_SCRIPT_SCREENS) {
    test(`every project shows, without filters, on a ${width} px wide screen`, async ({ page }) => {
      await page.setViewportSize({ width, height });
      await page.goto(HOME_ROUTE);

      await expect(page.locator(`${PROJECT_CARD_SELECTOR}:visible`)).toHaveCount(PROJECT_COUNT);
      // The build writes the group, which its styles hide
      await expect(getFilterGroup(page)).toHaveCount(1);
      await expect(getFilterGroup(page)).toBeHidden();
    });
  }
});

import { expect, test } from '@playwright/test';
import i18next from 'i18next';

import { fr } from '../src/i18n/fr.ts';
import experiencesData from '../src/pages/Home/Experiences/.data/experiences.json' with { type: 'json' };
import { JOB_LIST_ID } from '../src/pages/Home/Experiences/constants.ts';
import { isCurrentJob } from '../src/pages/Home/Experiences/utils.ts';
import { HOME_ROUTE } from './constants.ts';
import { waitForReactTakeover } from './loading.ts';
import { lacksDevToolsProtocol } from './utils.ts';

/** Why the test runs in Chromium only: WebKit has no DevTools protocol. */
const DEVTOOLS_PROTOCOL_SKIP_REASON =
  'reads the accessibility tree of Chromium through its protocol';

/**
 * Writes a name as a screen reader says it: the no-break space after the company as a space, and
 * no space before a comma, which Chromium puts before a text hidden out of the flow, such as the
 * end ", en poste" of the title of the current job (ISF-590-E1).
 */
const toSpokenName = (name: string) => name.replace(/\s+/gu, ' ').replaceAll(' ,', ',');

test.use({ reducedMotion: 'reduce' });

// Playwright computes names on its own: it found the space between the company and the job that
// Chromium left out of the accessibility tree that screen readers read ("Sewan GroupeDéveloppeur")
test('Chromium names each job heading with its company, a space, then its job', async ({
  page,
  browserName,
}) => {
  test.skip(lacksDevToolsProtocol(browserName), DEVTOOLS_PROTOCOL_SKIP_REASON);
  const french = i18next.createInstance();
  await french.init({ lng: 'fr', resources: { fr: { translation: fr } } });
  const expectedNames = experiencesData.experiences.map(({ summary }) => {
    const name = `${french.t(summary.companyKey)} ${french.t(summary.titleKey)}`;
    return isCurrentJob(summary) ? `${name}${french.t('experiences.currentInTitle')}` : name;
  });

  await page.goto(HOME_ROUTE);
  await waitForReactTakeover(page);
  // The earlier jobs show, so that their headings join the accessibility tree
  await page.locator('#experiences').getByRole('button').click();
  await expect(page.locator(`#${JOB_LIST_ID} > li:visible`)).toHaveCount(expectedNames.length);

  const session = await page.context().newCDPSession(page);
  const { result } = await session.send('Runtime.evaluate', {
    expression: `document.getElementById('${JOB_LIST_ID}')`,
  });
  const { nodes } = await session.send('Accessibility.queryAXTree', {
    objectId: result.objectId,
    role: 'heading',
  });
  const names = nodes.filter(node => !node.ignored).map(node => String(node.name?.value));

  expect(names.map(toSpokenName)).toEqual(expectedNames);
});

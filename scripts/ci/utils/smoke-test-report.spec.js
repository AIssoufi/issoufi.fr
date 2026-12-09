import { readFileSync } from 'node:fs';

import { SITE_URL as APP_SITE_URL } from '../../../src/utils/pages.ts';
import { SITEMAP_URL } from '../../../src/utils/sitemap.ts';
import { SITE_URL } from '../constants/site.mjs';
import { getFileChecks } from './page-checks.mjs';
import { renderSmokeTestReport, resolveSiteUrl } from './smoke-test-report.mjs';

/** Source of the `robots.txt` of the build, which tells search engines where the sitemap is. */
const ROBOTS_FILE = 'public/robots.txt';

/** Names the files that write the address of the production site, when they no longer agree. */
const PRODUCTION_ADDRESS_MESSAGE = `keep SITE_URL of src/utils/pages.ts and scripts/ci/constants/site.mjs, and the Sitemap line of ${ROBOTS_FILE}, on the same address`;

describe('resolveSiteUrl', () => {
  it('checks the production site when the command has no argument', () => {
    expect(resolveSiteUrl(undefined)).toBe(SITE_URL);
  });

  it.each(['https://develop.issoufi-fr.pages.dev', 'https://issoufi.fr', 'not a URL'])(
    'keeps the argument %o as given',
    argument => {
      expect(resolveSiteUrl(argument)).toBe(argument);
    },
  );

  // An unset deployment URL must fail the smoke test, not check production in place of a preview
  it.each(['', ' '])('keeps the empty argument %o rather than checking production', argument => {
    expect(resolveSiteUrl(argument)).toBe(argument);
  });

  it.each([null, 42, {}, ['https://issoufi.fr/']])('gives no site for %o', argument => {
    expect(resolveSiteUrl(argument)).toBe('');
  });
});

describe('production address', () => {
  it('is the same in the app and in the CI scripts', () => {
    expect(new URL(APP_SITE_URL).href, PRODUCTION_ADDRESS_MESSAGE).toBe(SITE_URL);
  });

  it(`hosts the sitemap that ${ROBOTS_FILE} declares`, () => {
    const robotsLines = readFileSync(ROBOTS_FILE, 'utf8').split(/\r?\n/);

    expect(robotsLines, PRODUCTION_ADDRESS_MESSAGE).toContain(`Sitemap: ${SITEMAP_URL}`);
  });
});

describe('renderSmokeTestReport', () => {
  const siteUrl = 'https://issoufi.fr';
  const pages = [
    { file: 'index.html', route: '/', status: 200 },
    { file: '404.html', route: '/smoke-test-page-that-does-not-exist', status: 404 },
  ];

  it('lists the routes served as built', () => {
    expect(renderSmokeTestReport({ siteUrl, pages })).toBe(
      '## Smoke test\n\n✅ https://issoufi.fr serves `/` (200), `/smoke-test-page-that-does-not-exist` (404) as built.\n',
    );
  });

  it('lists the files served as built after the pages', () => {
    const files = getFileChecks(['sitemap.xml']);

    expect(renderSmokeTestReport({ siteUrl, pages: [pages[0], ...files] })).toBe(
      '## Smoke test\n\n✅ https://issoufi.fr serves `/` (200), `/sitemap.xml` (200) as built.\n',
    );
  });

  it('lists the problems instead of the routes', () => {
    const problems = ['/: status 500 instead of 200', '/: title "" instead of "Accueil"'];
    expect(renderSmokeTestReport({ siteUrl, pages, problems })).toBe(
      [
        '## Smoke test',
        '',
        '❌ https://issoufi.fr:',
        '',
        '- /: status 500 instead of 200',
        '- /: title "" instead of "Accueil"',
        '',
      ].join('\n'),
    );
  });

  it.each([undefined, null, [], {}])('reports a failure when the pages are %o', pagesToCheck => {
    expect(renderSmokeTestReport({ siteUrl, pages: pagesToCheck })).toBe(
      '## Smoke test\n\n❌ https://issoufi.fr: no page of the build was checked.\n',
    );
  });

  it('leaves out the entries that are not page checks', () => {
    const report = renderSmokeTestReport({
      siteUrl,
      pages: [
        null,
        {},
        { file: 'projects.html', route: 42, status: 200 },
        { file: 'projects.html', route: '/projects' },
        { file: 'projects.html', route: '/projects', status: '200' },
        { file: 'projects.html', route: '/projects', status: NaN },
        { route: '/projects', status: 200 },
        pages[0],
      ],
    });
    expect(report).toBe('## Smoke test\n\n✅ https://issoufi.fr serves `/` (200) as built.\n');
  });

  it.each([undefined, null, {}])('reports a success when the problems are %o', problems => {
    expect(renderSmokeTestReport({ siteUrl, pages: [pages[0]], problems })).toBe(
      '## Smoke test\n\n✅ https://issoufi.fr serves `/` (200) as built.\n',
    );
  });

  it('leaves out the problems that are not text', () => {
    expect(renderSmokeTestReport({ siteUrl, pages, problems: [null, 42, '/: failed'] })).toBe(
      '## Smoke test\n\n❌ https://issoufi.fr:\n\n- /: failed\n',
    );
    expect(renderSmokeTestReport({ siteUrl, pages, problems: [null] })).toContain('✅');
  });

  it.each([undefined, null, '', 42, { href: siteUrl }])('leaves the site URL %o empty', url => {
    expect(renderSmokeTestReport({ siteUrl: url, pages: [pages[0]] })).toBe(
      '## Smoke test\n\n✅  serves `/` (200) as built.\n',
    );
  });

  it('reports a failure when no entry is a page check', () => {
    expect(renderSmokeTestReport({ siteUrl, pages: [{ route: '/' }] })).toBe(
      '## Smoke test\n\n❌ https://issoufi.fr: no page of the build was checked.\n',
    );
  });
});

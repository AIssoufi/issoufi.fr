import { SITEMAP_FILE_NAME } from '../../../src/utils/sitemap.ts';
import {
  getWebManifestFiles,
  WEB_MANIFEST_FILE_NAME,
  WEB_MANIFEST_MEDIA_TYPE,
} from '../../../src/utils/webManifest.ts';
import { getFileChecks, getPageChecks, isPageCheck, splitBuildPath } from './page-checks.mjs';

describe('isPageCheck', () => {
  it.each([
    { file: 'index.html', route: '/', status: 200 },
    { file: '404.html', route: '/smoke-test-page-that-does-not-exist', status: 404 },
  ])('accepts %o', value => {
    expect(isPageCheck(value)).toBe(true);
  });

  it.each([
    undefined,
    null,
    'index.html',
    42,
    [],
    {},
    { route: '/', status: 200 },
    { file: 'index.html', status: 200 },
    { file: 'index.html', route: '/' },
    { file: 'index.html', route: '/', status: '200' },
    { file: 'index.html', route: '/', status: NaN },
    { file: 'index.html', route: '/', status: Infinity },
    { file: 'index.html', route: '/', status: 200.5 },
    { file: 42, route: '/', status: 200 },
    { file: '', route: '/', status: 200 },
    { file: 'index.html', route: '', status: 200 },
  ])('rejects %o', value => {
    expect(isPageCheck(value)).toBe(false);
  });
});

describe('splitBuildPath', () => {
  it.each([
    ['index.html', '', 'index.html'],
    ['404.html', '', '404.html'],
    ['en/projects.html', '/en', 'projects.html'],
    ['en/index.html', '/en', 'index.html'],
    ['a/b/page.html', '/a/b', 'page.html'],
  ])('splits %j into the folder route %j and the name %j', (file, folderRoute, name) => {
    expect(splitBuildPath(file)).toEqual({ folderRoute, name });
  });

  it('gives an empty name to a path that ends with a separator', () => {
    expect(splitBuildPath('en/')).toEqual({ folderRoute: '/en', name: '' });
  });

  it('gives an empty folder route and name to an empty path', () => {
    expect(splitBuildPath('')).toEqual({ folderRoute: '', name: '' });
  });
});

describe('getPageChecks', () => {
  it('maps each HTML file of the build to its route and status', () => {
    expect(getPageChecks(['index.html', 'projects.html', '404.html'])).toEqual([
      { file: 'index.html', route: '/', status: 200 },
      { file: 'projects.html', route: '/projects', status: 200 },
      { file: '404.html', route: '/smoke-test-page-that-does-not-exist', status: 404 },
    ]);
  });

  it('maps the pages of a language folder to the routes of its prefix', () => {
    expect(
      getPageChecks(['en/index.html', 'en/projects.html', 'en/experiences.html', 'en/404.html']),
    ).toEqual([
      { file: 'en/index.html', route: '/en/', status: 200 },
      { file: 'en/projects.html', route: '/en/projects', status: 200 },
      { file: 'en/experiences.html', route: '/en/experiences', status: 200 },
      { file: 'en/404.html', route: '/en/smoke-test-page-that-does-not-exist', status: 404 },
    ]);
  });

  it('maps a page of nested folders to the route of its folders', () => {
    expect(getPageChecks(['a/b/index.html', 'a/b/page.html', 'a/b/404.html'])).toEqual([
      { file: 'a/b/index.html', route: '/a/b/', status: 200 },
      { file: 'a/b/page.html', route: '/a/b/page', status: 200 },
      { file: 'a/b/404.html', route: '/a/b/smoke-test-page-that-does-not-exist', status: 404 },
    ]);
  });

  it('reads the paths that Node.js lists with backslashes on Windows', () => {
    expect(getPageChecks(['en\\projects.html'])).toEqual([
      { file: 'en/projects.html', route: '/en/projects', status: 200 },
    ]);
  });

  it('ignores the files that are not HTML pages', () => {
    expect(
      getPageChecks([
        'assets',
        'assets/index-B7cJ.js',
        'chess.png',
        'robots.txt',
        'index.html.map',
      ]),
    ).toEqual([]);
  });

  it.each([undefined, null, [], 'index.html', {}])('gives no check for %o', fileNames => {
    expect(getPageChecks(fileNames)).toEqual([]);
  });

  it('ignores entries that are not file names', () => {
    expect(getPageChecks([null, 42, { name: 'index.html' }, 'index.html'])).toEqual([
      { file: 'index.html', route: '/', status: 200 },
    ]);
  });
});

describe('getFileChecks', () => {
  it('checks robots.txt and sitemap.xml at the root of the site', () => {
    expect(getFileChecks(['index.html', 'sitemap.xml', 'assets/index.js', 'robots.txt'])).toEqual([
      { file: 'robots.txt', route: '/robots.txt', status: 200 },
      { file: 'sitemap.xml', route: '/sitemap.xml', status: 200 },
    ]);
  });

  it('checks the sitemap under the name the build writes it with', () => {
    expect(getFileChecks([SITEMAP_FILE_NAME])).toEqual([
      { file: SITEMAP_FILE_NAME, route: `/${SITEMAP_FILE_NAME}`, status: 200 },
    ]);
  });

  it('gives no check for a file that the build does not have', () => {
    expect(getFileChecks(['index.html', 'robots.txt'])).toEqual([
      { file: 'robots.txt', route: '/robots.txt', status: 200 },
    ]);
  });

  it('gives no check for a file that the build has only in a folder', () => {
    expect(getFileChecks(['en/sitemap.xml', 'en\\robots.txt'])).toEqual([]);
  });

  it('ignores the other files and the entries that are not file names', () => {
    expect(
      getFileChecks(['favicon.ico', 'manifest.json', null, 42, { name: 'robots.txt' }]),
    ).toEqual([]);
  });

  it.each([undefined, null, [], 'robots.txt', {}])('gives no check for %o', fileNames => {
    expect(getFileChecks(fileNames)).toEqual([]);
  });

  it('checks the web app manifest of every language, at the root and in each folder', () => {
    expect(
      getFileChecks(['manifest.webmanifest', 'en/index.html', 'en\\manifest.webmanifest']),
    ).toEqual([
      {
        file: 'manifest.webmanifest',
        route: '/manifest.webmanifest',
        status: 200,
        mediaType: 'application/manifest+json',
      },
      {
        file: 'en/manifest.webmanifest',
        route: '/en/manifest.webmanifest',
        status: 200,
        mediaType: 'application/manifest+json',
      },
    ]);
  });

  it('checks the files in the order of the list, then of the build', () => {
    expect(
      getFileChecks(['en/manifest.webmanifest', 'sitemap.xml', 'manifest.webmanifest']).map(
        ({ file }) => file,
      ),
    ).toEqual(['sitemap.xml', 'en/manifest.webmanifest', 'manifest.webmanifest']);
  });

  it('checks the web app manifests under the name and media type that the build gives them', () => {
    const [manifestCheck] = getFileChecks([WEB_MANIFEST_FILE_NAME]);

    expect(manifestCheck).toEqual(
      expect.objectContaining({ file: WEB_MANIFEST_FILE_NAME, mediaType: WEB_MANIFEST_MEDIA_TYPE }),
    );
  });

  it('checks the web app manifest of every language that the build writes', () => {
    expect(
      getFileChecks(getWebManifestFiles().map(({ fileName }) => fileName)).map(({ file }) => file),
    ).toEqual(getWebManifestFiles().map(({ fileName }) => fileName));
  });
});

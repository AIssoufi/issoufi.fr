import { compareFile, comparePage, readPageHead } from './page-comparison.mjs';

describe('readPageHead', () => {
  it('reads the title and the canonical URL across line breaks', () => {
    const html = `<head>
      <title> Projets - ADAM Issoufi </title>
      <link
        rel="canonical"
        href="https://issoufi.fr/projects"
      />
    </head>`;
    expect(readPageHead(html)).toEqual({
      title: 'Projets - ADAM Issoufi',
      canonical: 'https://issoufi.fr/projects',
    });
  });

  it('reads a canonical link whose href comes first', () => {
    const html = '<link href="https://issoufi.fr/" rel="canonical">';
    expect(readPageHead(html).canonical).toBe('https://issoufi.fr/');
  });

  it('reads the href attribute, not a data-href one', () => {
    const html =
      '<link rel="canonical" data-href="https://example.com/" href="https://issoufi.fr/">';
    expect(readPageHead(html).canonical).toBe('https://issoufi.fr/');
  });

  it('ignores the other links', () => {
    const html = '<link rel="icon" href="/favicon.ico" /><title>Home</title>';
    expect(readPageHead(html)).toEqual({ title: 'Home', canonical: '' });
  });

  it.each([undefined, null, 42, '', '<html></html>'])('gives empty values for %s', html => {
    expect(readPageHead(html)).toEqual({ title: '', canonical: '' });
  });
});

describe('comparePage', () => {
  const page = { file: 'projects.html', route: '/projects', status: 200 };
  const builtHtml =
    '<title>Projets - ADAM Issoufi</title><link rel="canonical" href="https://issoufi.fr/projects" />';

  it('finds no problem when the page is served as built', () => {
    expect(comparePage({ page, status: 200, servedHtml: builtHtml, builtHtml })).toEqual([]);
  });

  it('reports an unexpected status', () => {
    expect(comparePage({ page, status: 404, servedHtml: builtHtml, builtHtml })).toEqual([
      '/projects: status 404 instead of 200',
    ]);
  });

  it('reports another title and another canonical URL', () => {
    const servedHtml =
      '<title>Page introuvable - ADAM Issoufi</title><link rel="canonical" href="https://issoufi.fr/" />';
    expect(comparePage({ page, status: 200, servedHtml, builtHtml })).toEqual([
      '/projects: title "Page introuvable - ADAM Issoufi" instead of "Projets - ADAM Issoufi"',
      '/projects: canonical "https://issoufi.fr/" instead of "https://issoufi.fr/projects"',
    ]);
  });

  it('reports a built page without a title, even when the served page has none either', () => {
    expect(comparePage({ page, status: 200, servedHtml: '', builtHtml: '' })).toEqual([
      '/projects: projects.html has no title in the build',
    ]);
  });

  it.each([undefined, null, {}, { route: '/projects', status: 200 }])(
    'reports the missing or malformed page %o as a single problem',
    malformedPage => {
      expect(
        comparePage({ page: malformedPage, status: 200, servedHtml: builtHtml, builtHtml }),
      ).toEqual(['A page check without a file, a route or an integer status cannot be compared']);
    },
  );

  it.each([undefined, null, NaN, Infinity, 200.5, '200'])(
    'reports the served status %o as unknown',
    status => {
      expect(comparePage({ page, status, servedHtml: builtHtml, builtHtml })).toEqual([
        '/projects: status unknown instead of 200',
      ]);
    },
  );

  it('reports a missing served page as an empty one', () => {
    expect(comparePage({ page, status: 200, builtHtml })).toEqual([
      '/projects: title "" instead of "Projets - ADAM Issoufi"',
      '/projects: canonical "" instead of "https://issoufi.fr/projects"',
    ]);
  });
});

describe('compareFile', () => {
  const check = { file: 'sitemap.xml', route: '/sitemap.xml', status: 200 };
  const builtText = '<?xml version="1.0" encoding="UTF-8"?>\n<urlset></urlset>\n';

  it('finds no problem when the file is served as built', () => {
    expect(compareFile({ check, status: 200, servedText: builtText, builtText })).toEqual([]);
  });

  it('reports an unexpected status', () => {
    expect(compareFile({ check, status: 404, servedText: builtText, builtText })).toEqual([
      '/sitemap.xml: status 404 instead of 200',
    ]);
  });

  it('reports a content that differs from the build, by a single character', () => {
    const servedText = builtText.replace('\n<urlset>', '<urlset>');

    expect(compareFile({ check, status: 200, servedText, builtText })).toEqual([
      '/sitemap.xml: content differs from sitemap.xml of the build',
    ]);
  });

  it('reports the not found page served in place of the file, with both problems', () => {
    const servedText = '<!doctype html><title>Page introuvable</title>';

    expect(compareFile({ check, status: 404, servedText, builtText })).toEqual([
      '/sitemap.xml: status 404 instead of 200',
      '/sitemap.xml: content differs from sitemap.xml of the build',
    ]);
  });

  it.each([undefined, null, 42, ''])(
    'reports a file empty in the build, %o, even when the site serves it empty too',
    emptyText => {
      expect(compareFile({ check, status: 200, servedText: '', builtText: emptyText })).toEqual([
        '/sitemap.xml: sitemap.xml is empty in the build',
      ]);
    },
  );

  it.each([undefined, null, 42])('reports the served content %o as differing', servedText => {
    expect(compareFile({ check, status: 200, servedText, builtText })).toEqual([
      '/sitemap.xml: content differs from sitemap.xml of the build',
    ]);
  });

  it.each([undefined, null, NaN, 200.5, '200'])(
    'reports the served status %o as unknown',
    status => {
      expect(compareFile({ check, status, servedText: builtText, builtText })).toEqual([
        '/sitemap.xml: status unknown instead of 200',
      ]);
    },
  );

  it.each([undefined, null, {}, { route: '/sitemap.xml', status: 200 }])(
    'reports the missing or malformed file check %o as a single problem',
    malformedCheck => {
      expect(
        compareFile({ check: malformedCheck, status: 200, servedText: builtText, builtText }),
      ).toEqual(['A file check without a file, a route or an integer status cannot be compared']);
    },
  );

  it('ignores the media type of a file whose check names none', () => {
    expect(
      compareFile({
        check,
        status: 200,
        servedText: builtText,
        builtText,
        contentType: 'text/html',
      }),
    ).toEqual([]);
  });

  describe('media type', () => {
    const manifestCheck = {
      file: 'en/manifest.webmanifest',
      route: '/en/manifest.webmanifest',
      status: 200,
      mediaType: 'application/manifest+json',
    };
    const manifest = '{\n  "lang": "en"\n}\n';

    it.each([
      'application/manifest+json',
      'application/manifest+json; charset=utf-8',
      'Application/Manifest+JSON',
    ])('accepts the Content-Type %j', contentType => {
      expect(
        compareFile({
          check: manifestCheck,
          status: 200,
          servedText: manifest,
          builtText: manifest,
          contentType,
        }),
      ).toEqual([]);
    });

    it.each([
      ['application/json', 'application/json'],
      ['text/html; charset=utf-8', 'text/html'],
      ['', 'no media type'],
      [null, 'no media type'],
      [undefined, 'no media type'],
    ])('reports the Content-Type %j', (contentType, servedAs) => {
      expect(
        compareFile({
          check: manifestCheck,
          status: 200,
          servedText: manifest,
          builtText: manifest,
          contentType,
        }),
      ).toEqual([
        `/en/manifest.webmanifest: served as ${servedAs} instead of application/manifest+json`,
      ]);
    });

    it('reports a wrong media type along with a wrong content', () => {
      expect(
        compareFile({
          check: manifestCheck,
          status: 200,
          servedText: '<!doctype html>',
          builtText: manifest,
          contentType: 'text/html',
        }),
      ).toEqual([
        '/en/manifest.webmanifest: served as text/html instead of application/manifest+json',
        '/en/manifest.webmanifest: content differs from en/manifest.webmanifest of the build',
      ]);
    });
  });
});

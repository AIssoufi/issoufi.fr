import { PAGES } from '../src/utils/pages.ts';
import { NOT_FOUND_ROUTE } from './constants.ts';
import {
  getBoxBottom,
  getBoxCenterDistanceY,
  getCheckedRoutes,
  getScreenBox,
  getScreenCenter,
  isBoxAfter,
  isBoxBelow,
  isBoxInside,
  isGoogleHost,
  isGoogleUrl,
  isSecurityPolicyMessage,
  lacksDevToolsProtocol,
} from './utils.ts';

describe('getCheckedRoutes', () => {
  it('opens every page of PAGES, then the not found page, in the default language', () => {
    expect(getCheckedRoutes({ pages: PAGES })).toEqual([
      ...PAGES.map(({ path }) => path),
      NOT_FOUND_ROUTE,
    ]);
    expect(getCheckedRoutes({ pages: PAGES, language: 'fr' })).toEqual([
      ...PAGES.map(({ path }) => path),
      NOT_FOUND_ROUTE,
    ]);
  });

  it('opens every page of PAGES, then the not found page, at their English routes', () => {
    expect(getCheckedRoutes({ pages: PAGES, language: 'en' })).toEqual([
      '/en/',
      '/en/mentions-legales',
      `/en${NOT_FOUND_ROUTE}`,
    ]);
  });

  it('opens a new page without any change to the tests', () => {
    expect(getCheckedRoutes({ pages: [{ path: '/' }, { path: '/skills' }] })).toEqual([
      '/',
      '/skills',
      NOT_FOUND_ROUTE,
    ]);
  });

  it('keeps the order of the pages', () => {
    expect(getCheckedRoutes({ pages: [{ path: '/projects' }, { path: '/' }] })).toEqual([
      '/projects',
      '/',
      NOT_FOUND_ROUTE,
    ]);
  });

  describe('edge cases', () => {
    it.each([undefined, null, [], 'index.html', 42, { path: '/' }])(
      'opens only the not found page for the pages %j',
      pages => {
        expect(getCheckedRoutes({ pages: pages as never })).toEqual([NOT_FOUND_ROUTE]);
      },
    );

    it('opens only the not found page without any parameter', () => {
      expect(getCheckedRoutes()).toEqual([NOT_FOUND_ROUTE]);
    });

    it.each(['de', 'EN', '', null, undefined, 42])(
      'opens the routes of the default language for the language %j',
      language => {
        expect(getCheckedRoutes({ pages: [{ path: '/projects' }], language })).toEqual([
          '/projects',
          NOT_FOUND_ROUTE,
        ]);
      },
    );

    it('opens each route once, a page at the not found route included', () => {
      expect(
        getCheckedRoutes({ pages: [{ path: '/' }, { path: '/' }, { path: NOT_FOUND_ROUTE }] }),
      ).toEqual(['/', NOT_FOUND_ROUTE]);
    });

    it('opens an English route given to it once, in English', () => {
      expect(
        getCheckedRoutes({
          pages: [{ path: '/en/projects' }, { path: '/projects' }],
          language: 'en',
        }),
      ).toEqual(['/en/projects', `/en${NOT_FOUND_ROUTE}`]);
    });

    it.each([undefined, null, '', 'projects', 'https://issoufi.fr/', 42, ['/'], {}])(
      'skips a page whose path %j is not a route',
      path => {
        expect(getCheckedRoutes({ pages: [{ path }, { path: '/' }] })).toEqual([
          '/',
          NOT_FOUND_ROUTE,
        ]);
      },
    );

    it.each([undefined, null, '/projects', 42, true])(
      'skips the entry %j, which is not a page',
      entry => {
        expect(getCheckedRoutes({ pages: [entry as never, { path: '/' }] })).toEqual([
          '/',
          NOT_FOUND_ROUTE,
        ]);
      },
    );

    it('skips a page without a path', () => {
      expect(getCheckedRoutes({ pages: [{}, { path: '/' }] })).toEqual(['/', NOT_FOUND_ROUTE]);
    });
  });
});

describe('getBoxCenterDistanceY', () => {
  const cvButton = { x: 735, y: 450, width: 44, height: 44 };

  it('finds no distance between a box and the box it is centered on', () => {
    expect(
      getBoxCenterDistanceY({
        box: { x: 590, y: 456.5, width: 140, height: 31 },
        referenceBox: cvButton,
      }),
    ).toBe(0);
  });

  it.each([
    ['above', { x: 590, y: 455.5, width: 140, height: 31 }, 1],
    ['below', { x: 590, y: 457, width: 140, height: 31 }, 0.5],
    ['far from', { x: 590, y: 0, width: 140, height: 32 }, 456],
  ])('measures a box centered %s the reference', (_name, box, expected) => {
    expect(getBoxCenterDistanceY({ box, referenceBox: cvButton })).toBe(expected);
    expect(getBoxCenterDistanceY({ box: cvButton, referenceBox: box })).toBe(expected);
  });

  describe('edge cases', () => {
    it.each([
      undefined,
      null,
      {},
      'box',
      { x: 0, y: Number.NaN, width: 32, height: 32 },
      { x: 0, y: 0, width: 32, height: Number.NEGATIVE_INFINITY },
      { x: 590, y: '456', width: 140, height: 31 },
    ])('returns NaN for the box %j', box => {
      expect(getBoxCenterDistanceY({ box: box as never, referenceBox: cvButton })).toBeNaN();
      expect(getBoxCenterDistanceY({ box: cvButton, referenceBox: box as never })).toBeNaN();
    });

    it('returns NaN without boxes', () => {
      expect(getBoxCenterDistanceY()).toBeNaN();
    });
  });
});

describe('getBoxBottom', () => {
  it.each([
    [{ x: 1374, y: 361, width: 46, height: 78 }, 439],
    [{ x: 0, y: -20, width: 10, height: 20 }, 0],
    [{ x: 0, y: 12.5, width: 10, height: 0 }, 12.5],
  ])('finds the bottom of %j', (box, expected) => {
    expect(getBoxBottom(box)).toBe(expected);
  });

  describe('edge cases', () => {
    it.each([
      undefined,
      null,
      {},
      'box',
      { x: 0, y: Number.NaN, width: 10, height: 10 },
      { x: 0, y: 0, width: 10, height: Number.POSITIVE_INFINITY },
      { x: 0, y: '10', width: 10, height: 10 },
    ])('returns NaN for the box %j', box => {
      expect(getBoxBottom(box as never)).toBeNaN();
    });
  });
});

describe('isBoxInside', () => {
  const screen = { x: 0, y: 0, width: 800, height: 800 };

  it.each([
    ['a tooltip in the middle of the screen', { x: 590, y: 380, width: 140, height: 31 }],
    ['a box on its top left corner', { x: 0, y: 0, width: 10, height: 10 }],
    ['a box touching its right and bottom edges', { x: 790, y: 790, width: 10, height: 10 }],
    ['the screen itself', screen],
    ['a box without any size', { x: 400, y: 400, width: 0, height: 0 }],
  ])('finds %s inside it', (_name, box) => {
    expect(isBoxInside({ box, container: screen })).toBe(true);
  });

  it.each([
    ['cut by the left edge', { x: -0.5, y: 380, width: 140, height: 31 }],
    ['cut by the right edge', { x: 700, y: 380, width: 100.5, height: 31 }],
    ['cut by the top edge', { x: 590, y: -1, width: 140, height: 31 }],
    ['cut by the bottom edge', { x: 590, y: 780, width: 140, height: 31 }],
    ['wider than the screen', { x: -10, y: 380, width: 820, height: 31 }],
    ['out of the screen', { x: 900, y: 900, width: 10, height: 10 }],
  ])('finds a box %s outside it', (_name, box) => {
    expect(isBoxInside({ box, container: screen })).toBe(false);
  });

  it('measures from the position of the container', () => {
    const container = { x: 100, y: 100, width: 50, height: 50 };

    expect(isBoxInside({ box: { x: 110, y: 110, width: 10, height: 10 }, container })).toBe(true);
    expect(isBoxInside({ box: { x: 90, y: 110, width: 10, height: 10 }, container })).toBe(false);
  });

  describe('edge cases', () => {
    const box = { x: 590, y: 380, width: 140, height: 31 };

    it.each([
      undefined,
      null,
      {},
      'box',
      { x: 0, y: Number.NaN, width: 10, height: 10 },
      { x: 0, y: 0, width: Number.POSITIVE_INFINITY, height: 10 },
      { x: '0', y: 0, width: 10, height: 10 },
    ])('returns false for the box %j', invalidBox => {
      expect(isBoxInside({ box: invalidBox as never, container: screen })).toBe(false);
      expect(isBoxInside({ box, container: invalidBox as never })).toBe(false);
    });

    it('returns false without any parameters', () => {
      expect(isBoxInside()).toBe(false);
    });
  });
});

describe('isBoxBelow', () => {
  const reference = { x: 16, y: 16, width: 900, height: 44 };

  it.each([
    ['a box under it, past a margin', { x: 16, y: 72, width: 520, height: 300 }],
    ['a box whose top touches its bottom edge', { x: 16, y: 60, width: 520, height: 300 }],
    ['a box without any size under it', { x: 400, y: 80, width: 0, height: 0 }],
  ])('finds %s below it', (_name, box) => {
    expect(isBoxBelow({ box, reference })).toBe(true);
  });

  it.each([
    ['beside it, at the same top', { x: 940, y: 16, width: 520, height: 300 }],
    [
      'beside it, starting half a pixel above its bottom',
      { x: 940, y: 59.5, width: 520, height: 300 },
    ],
    ['above it', { x: 16, y: 0, width: 520, height: 10 }],
  ])('finds a box %s not below it', (_name, box) => {
    expect(isBoxBelow({ box, reference })).toBe(false);
  });

  describe('edge cases', () => {
    const box = { x: 16, y: 72, width: 520, height: 300 };

    it.each([
      undefined,
      null,
      {},
      'box',
      { x: 0, y: Number.NaN, width: 10, height: 10 },
      { x: 0, y: 0, width: 10, height: Number.POSITIVE_INFINITY },
      { x: 0, y: '72', width: 10, height: 10 },
    ])('returns false for the box %j', invalidBox => {
      expect(isBoxBelow({ box: invalidBox as never, reference })).toBe(false);
      expect(isBoxBelow({ box, reference: invalidBox as never })).toBe(false);
    });

    it('returns false without any parameters', () => {
      expect(isBoxBelow()).toBe(false);
    });
  });
});

describe('isBoxAfter', () => {
  const reference = { x: 48, y: 690, width: 174, height: 44 };

  it.each([
    ['on its right, at the same top', { x: 230, y: 690, width: 96, height: 44 }],
    ['touching its right edge, at the same top', { x: 222, y: 690, width: 96, height: 44 }],
    ['on the next row, at the left edge', { x: 48, y: 742, width: 96, height: 44 }],
    ['on the next row, further right', { x: 300, y: 742, width: 96, height: 44 }],
  ])('finds a box %s after it', (_name, box) => {
    expect(isBoxAfter({ box, reference })).toBe(true);
  });

  it.each([
    ['at the same place', reference],
    ['on its left, at the same top', { x: 0, y: 690, width: 40, height: 44 }],
    ['on its right, overlapping it', { x: 200, y: 690, width: 96, height: 44 }],
    ['on its right, a pixel lower', { x: 230, y: 691, width: 96, height: 44 }],
    ['on its right, a pixel higher', { x: 230, y: 689, width: 96, height: 44 }],
    ['above it', { x: 48, y: 600, width: 96, height: 44 }],
  ])('finds a box %s not after it', (_name, box) => {
    expect(isBoxAfter({ box, reference })).toBe(false);
  });

  describe('edge cases', () => {
    const box = { x: 230, y: 690, width: 96, height: 44 };

    it.each([
      undefined,
      null,
      {},
      'box',
      { x: Number.NaN, y: 690, width: 10, height: 10 },
      { x: 0, y: 690, width: Number.POSITIVE_INFINITY, height: 10 },
      { x: '230', y: 690, width: 10, height: 10 },
    ])('returns false for the box %j', invalidBox => {
      expect(isBoxAfter({ box: invalidBox as never, reference })).toBe(false);
      expect(isBoxAfter({ box, reference: invalidBox as never })).toBe(false);
    });

    it('returns false without any parameters', () => {
      expect(isBoxAfter()).toBe(false);
    });
  });
});

describe('getScreenBox', () => {
  it.each([
    [
      { width: 568, height: 320 },
      { x: 0, y: 0, width: 568, height: 320 },
    ],
    [
      { width: 1440, height: 800 },
      { x: 0, y: 0, width: 1440, height: 800 },
    ],
    [
      { width: 0, height: 0 },
      { x: 0, y: 0, width: 0, height: 0 },
    ],
  ])('builds the box of a screen of %j', (viewport, expected) => {
    expect(getScreenBox(viewport)).toEqual(expected);
  });

  it('holds what shows whole on the screen, and not what it cuts', () => {
    const screen = getScreenBox({ width: 568, height: 320 });

    expect(isBoxInside({ box: { x: 230, y: 250, width: 32, height: 32 }, container: screen })).toBe(
      true,
    );
    expect(isBoxInside({ box: { x: 230, y: 305, width: 32, height: 32 }, container: screen })).toBe(
      false,
    );
  });

  describe('edge cases', () => {
    it.each([
      undefined,
      null,
      {},
      'screen',
      { width: 568 },
      { width: Number.NaN, height: 320 },
      { width: 568, height: Number.POSITIVE_INFINITY },
      { width: '568', height: 320 },
    ])('returns null for the size %j, inside which no box is', viewport => {
      expect(getScreenBox(viewport as never)).toBeNull();
      expect(
        isBoxInside({
          box: { x: 0, y: 0, width: 1, height: 1 },
          container: getScreenBox(viewport as never),
        }),
      ).toBe(false);
    });
  });
});

describe('isGoogleHost', () => {
  it.each([
    'fonts.googleapis.com',
    'fonts.gstatic.com',
    'google.com',
    'www.google.com',
    'www.googletagmanager.com',
    'region1.google-analytics.com',
    'stats.g.doubleclick.net',
    'www.youtube-nocookie.com',
    'i.ytimg.com',
    'www.recaptcha.net',
    'google.fr',
    'www.google.co.uk',
    'google.com.br',
    'FONTS.GOOGLEAPIS.COM',
    'fonts.googleapis.com.',
    '  fonts.gstatic.com ',
  ])('finds that %s belongs to Google', host => {
    expect(isGoogleHost(host)).toBe(true);
  });

  it.each([
    'issoufi.fr',
    'localhost',
    '127.0.0.1',
    'notgoogle.com',
    'mygoogleapis.com',
    'google.com.example.org',
    'googleapis.com.evil.net',
    'fonts.bunny.net',
    'github.com',
    '',
  ])('finds that %j does not belong to Google', host => {
    expect(isGoogleHost(host)).toBe(false);
  });

  it.each([undefined, null, 42, {}, ['google.com']])('finds no Google host in %j', host => {
    expect(isGoogleHost(host)).toBe(false);
  });
});

describe('isGoogleUrl', () => {
  it.each([
    'https://fonts.googleapis.com/css2?family=Montserrat&display=swap',
    'https://fonts.gstatic.com/s/montserrat/v31/JTUSjIg1_i6t8kCHKm459WlhyyTh89Y.woff2',
    'http://www.google-analytics.com/collect',
    'https://www.google.fr/',
    'wss://www.youtube.com/socket',
    'https://fonts.googleapis.com:443/css2',
  ])('finds that %s goes to Google', url => {
    expect(isGoogleUrl(url)).toBe(true);
  });

  it.each([
    'http://localhost:4173/fonts/montserrat-latin.woff2',
    'https://issoufi.fr/en/projects',
    'https://example.org/?next=https://fonts.googleapis.com/css2',
    'https://github.com/AIssoufi',
    'data:font/woff2;base64,d09GMg==',
    'blob:http://localhost:4173/0f2a',
    'about:blank',
    'chrome-extension://google.com/script.js',
  ])('finds that %s does not go to Google', url => {
    expect(isGoogleUrl(url)).toBe(false);
  });

  it.each([
    undefined,
    null,
    42,
    {},
    '',
    'fonts.googleapis.com',
    '//fonts.googleapis.com',
    'http://',
  ])('finds no Google request in %j, not an absolute URL', url => {
    expect(isGoogleUrl(url)).toBe(false);
  });
});

describe('isSecurityPolicyMessage', () => {
  it.each([
    "Executing inline script violates the following Content Security Policy directive 'script-src 'self''. The action has been blocked.",
    "Loading the image 'https://example.org/a.png' violates the following Content Security Policy directive: \"img-src 'self' data:\". The action has been blocked.",
    "Refused to load the script 'https://example.org/a.js' because it violates the following Content Security Policy directive: \"script-src 'self'\".",
    'Refused to apply inline style because it violates the following Content Security Policy directive: "style-src \'self\'".',
    'Refused to execute inline script because it violates the following Content Security Policy directive: "script-src \'self\'".',
    "The Content Security Policy directive 'frame-ancestors' is ignored when delivered via a <meta> element.",
    "Unrecognized Content-Security-Policy directive 'navigate-to'.",
    "Error with Permissions-Policy header: Unrecognized feature: 'interest-cohort'.",
    'Potential permissions policy violation: camera is not allowed in this document.',
  ])('finds that %j is about a security policy', text => {
    expect(isSecurityPolicyMessage(text)).toBe(true);
  });

  it.each([
    'Failed to load resource: the server responded with a status of 404 (Not Found)',
    'Download the React DevTools for a better development experience',
    'The security of this page is fine',
    'Content policy updated',
    '',
  ])('finds that %j is about no security policy', text => {
    expect(isSecurityPolicyMessage(text)).toBe(false);
  });

  it.each([undefined, null, 42, {}, ['Content Security Policy']])(
    'finds no security policy message in %j, not a string',
    text => {
      expect(isSecurityPolicyMessage(text)).toBe(false);
    },
  );
});

describe('getScreenCenter', () => {
  it.each([
    [
      { width: 568, height: 320 },
      { x: 284, y: 160 },
    ],
    [
      { width: 375, height: 667 },
      { x: 187.5, y: 333.5 },
    ],
    [
      { width: 0, height: 0 },
      { x: 0, y: 0 },
    ],
  ])('finds the middle of a screen of %j', (viewport, expected) => {
    expect(getScreenCenter(viewport)).toEqual(expected);
  });

  describe('edge cases', () => {
    it.each([
      undefined,
      null,
      {},
      { height: 320 },
      { width: Number.NaN, height: 320 },
      { width: 568, height: Number.NEGATIVE_INFINITY },
      { width: 568, height: '320' },
    ])('returns null for the size %j', viewport => {
      expect(getScreenCenter(viewport as never)).toBeNull();
    });
  });
});

describe('lacksDevToolsProtocol', () => {
  it('finds the DevTools protocol in Chromium', () => {
    expect(lacksDevToolsProtocol('chromium')).toBe(false);
  });

  it.each(['webkit', 'firefox'])('finds none in %s', browserName => {
    expect(lacksDevToolsProtocol(browserName)).toBe(true);
  });

  describe('edge cases', () => {
    it.each([undefined, null, '', 'Chromium', ' chromium', 42])(
      'finds none for the browser name %j',
      browserName => {
        expect(lacksDevToolsProtocol(browserName)).toBe(true);
      },
    );
  });
});

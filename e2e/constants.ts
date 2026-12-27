import { MAIN_CONTENT_ID } from '../src/constants/landmarks.ts';
import type { Language, Translations } from '../src/i18n/types.ts';
import { theme } from '../src/theme/theme.ts';
import { LEGAL_PAGE, NOT_FOUND_FOLDER, type Page } from '../src/utils/pages.ts';

/**
 * Screen widths, in pixels, at which the browser tests open the pages, and every page must fit
 * without scrolling sideways: the narrowest phones still in use (320), two common phone widths
 * (375 and 414), a tablet held upright (768) and sideways (1024), which get the header at the top
 * of the page, then a laptop (1280), which gets it in a column beside the sections, and a common
 * desktop width (1440), the width of the app container.
 */
export const SCREEN_WIDTHS_PX = [320, 375, 414, 768, 1024, 1280, 1440] as const;

/** Screen height of the browser tests, in pixels, the height of a common laptop screen. */
export const SCREEN_HEIGHT_PX = 800;

/** Path that no page uses, opened to check the not found page. */
export const NOT_FOUND_ROUTE = '/browser-test-page-that-does-not-exist';

/** HTTP status of the not found page, as Cloudflare Pages and `pnpm preview` serve it. */
export const NOT_FOUND_STATUS = 404;

/** Selector of the robots tag of a page, which tells search engines whether to index it. */
export const ROBOTS_META_SELECTOR = 'meta[name="robots"]';

/** Value of the robots tag of a page that search engines must not index, such as an error. */
export const NO_INDEX_ROBOTS = 'noindex';

/**
 * Paths of the former pages and of the home page of a language written with capitals, with the
 * language of their not found page: Cloudflare Pages matches the files and the redirects with
 * case, so the app shows the not found page there too, and reads a language prefix with capitals
 * as a path of the default language.
 */
export const CAPITALIZED_ROUTES: readonly { path: string; language: Language }[] = [
  { path: '/Projects', language: 'fr' },
  { path: '/en/Experiences', language: 'en' },
  { path: '/EN/', language: 'fr' },
];

/**
 * Unknown path wider than any phone screen, as a link shared by mail can be: percent-encoded words,
 * which the not found page names decoded, then a word of 64 letters, with no space to wrap at.
 */
export const LONG_NOT_FOUND_ROUTE = `/projets/2024/un%20lien%20partag%C3%A9%20tr%C3%A8s%20long%20depuis%20un%20mail/${'a'.repeat(64)}`;

/**
 * Screens on which the browser tests open the error pages, whose message must be centered in the
 * height of the page: a phone (375 × 667), a laptop (1440 × 900) and a large desktop screen
 * (2560 × 1440), where the message once sat near the top.
 */
export const ERROR_PAGE_SCREENS = [
  { width: 375, height: 667 },
  { width: 1440, height: 900 },
  { width: 2560, height: 1440 },
] as const;

/**
 * Largest distance allowed between the vertical center of the message of an error page and the
 * center of the page, as a share of the height of the page: 10 %.
 */
export const MAX_ERROR_MESSAGE_CENTER_OFFSET_RATIO = 0.1;

/**
 * Chunk of the not found page, loaded on its first visit, which the test of the
 * unexpected error keeps from loading, so the page fails to load (see `getChunkName`,
 * `vite/utils/chunks.ts`).
 */
export const NOT_FOUND_CHUNK_PATTERN = '**/assets/NotFound-*.js';

/**
 * `<main>` landmark that every page renders, the `Page` of `src/components/Page`, in the column of
 * the content beside the header, above the footer. The not found page shows it only once its
 * chunk is loaded.
 */
export const PAGE_SELECTOR = '[data-testid="app"] main';

/**
 * Message of an error page, the `StatusMessage` of `src/components/StatusPage`: the block of the
 * code, the title, the explanation and the buttons, right inside the `<main>` landmark.
 */
export const ERROR_MESSAGE_SELECTOR = `${PAGE_SELECTOR} > section`;

/**
 * Route of the home page of the default language, which holds every section.
 * Typed by `PAGES` (`src/utils/pages.ts`), so the type-check fails when the route changes there.
 */
export const HOME_ROUTE: Page['path'] = '/';

/**
 * Screens on which the tests follow the links to and from the legal page: a narrow phone, a common
 * one and desktop.
 */
export const LEGAL_PAGE_SCREENS: readonly { width: number; height: number }[] = [
  { width: 320, height: 640 },
  { width: 375, height: 667 },
  { width: 1440, height: 900 },
];

/** Fragment of the projects section, at which the tests open the home page of a language. */
export const SECTION_FRAGMENT = '#projects';

/** HTTP status of the redirect to the canonical path of a page, as Cloudflare Pages sends it. */
export const REDIRECT_STATUS = 308;

/** Name of the HTTP header of the URL of a redirect, in lower case as Playwright gives it. */
export const LOCATION_HEADER = 'location';

/**
 * Paths that name a page by another path than its canonical one, with the location to which
 * Cloudflare Pages and `pnpm preview` redirect them: the home page of a language with a trailing
 * slash, the legal page without one, both without their `.html`, and the query of the request kept.
 */
export const REDIRECTED_ROUTES: readonly { path: string; location: string }[] = [
  { path: '/index.html', location: '/' },
  { path: '/en', location: '/en/' },
  { path: '/en/index.html?a=1', location: '/en/?a=1' },
  { path: '/mentions-legales/', location: '/mentions-legales' },
  { path: '/en/mentions-legales.html', location: '/en/mentions-legales' },
];

/** HTTP status of the redirects of the former pages to their section (`public/_redirects`). */
export const SECTION_REDIRECT_STATUS = 301;

/**
 * Former pages of the projects and the experiences, with the location to which issoufi.fr and
 * `pnpm preview` redirect them: their section of the home page of their language, with the query
 * of the request before the fragment.
 */
export const SECTION_REDIRECT_ROUTES: readonly { path: string; location: string }[] = [
  { path: '/projects', location: '/#projects' },
  { path: '/experiences/', location: '/#experiences' },
  { path: '/en/projects?a=1', location: '/en/?a=1#projects' },
  { path: '/en/experiences', location: '/en/#experiences' },
];

/**
 * Paths of the configuration files of Cloudflare Pages at the root of the build, which it reads
 * and answers with the not found page of the default language.
 */
export const CLOUDFLARE_CONFIG_FILE_ROUTES: readonly string[] = ['/_headers', '/_redirects'];

/** Address of the short link `/code`, the repository of the site. */
const CODE_SHORT_LINK_TARGET = 'https://github.com/AIssoufi/issoufi.fr';

/** Address of the short link `/method`, the AI workflow of the repository. */
const METHOD_SHORT_LINK_TARGET = `${CODE_SHORT_LINK_TARGET}/tree/develop/docs/ai-workflow`;

/** HTTP status of the short links, as `public/_redirects` gives it. */
export const SHORT_LINK_STATUS = 302;

/**
 * Short links of `public/_redirects`, with the location that issoufi.fr and `pnpm preview` answer:
 * the target of the link, with the query of the request.
 */
export const SHORT_LINK_ROUTES: readonly { path: string; location: string }[] = [
  { path: '/code', location: CODE_SHORT_LINK_TARGET },
  { path: '/code/', location: CODE_SHORT_LINK_TARGET },
  { path: '/method', location: METHOD_SHORT_LINK_TARGET },
  { path: '/method/', location: METHOD_SHORT_LINK_TARGET },
  { path: '/code?a=1', location: `${CODE_SHORT_LINK_TARGET}?a=1` },
  { path: '/code/?a=1', location: `${CODE_SHORT_LINK_TARGET}?a=1` },
];

/** Paths close to a short link that issoufi.fr answers with a 404: a source matches as a whole. */
export const NOT_SHORT_LINK_ROUTES: readonly string[] = ['/Code', '/c%6Fde', '/en/code'];

/** Card of each project of the projects section of the home page, an item of its list of cards. */
export const PROJECT_CARD_SELECTOR = '#projects > ul > li';

/** Screenshot of a project card, inside its card: its image out of the picture of its animation. */
export const CARD_THUMBNAIL_SELECTOR = 'img:not(picture > img)';

/** Screenshot of each project card that has one, at the top of the card. */
export const PROJECT_THUMBNAIL_SELECTOR = `${PROJECT_CARD_SELECTOR} ${CARD_THUMBNAIL_SELECTOR}`;

/** Looping animation of a project card, inside its card, over its screenshot. */
export const CARD_ANIMATION_SELECTOR = 'picture > img';

/** Looping animation of each project card that has one. */
export const PROJECT_ANIMATION_SELECTOR = `${PROJECT_CARD_SELECTOR} ${CARD_ANIMATION_SELECTOR}`;

/** Button that pauses and plays the animation of a project card, inside its card, its only one. */
export const CARD_ANIMATION_BUTTON_SELECTOR = 'button';

/**
 * Cards of the home page that light up and tilt under the pointer (`pointerSpotlight`,
 * `pointerTilt`): a job of the experiences section, whose first item is its first card, a project,
 * and the contact panel.
 */
export const SPOTLIGHT_CARD_SELECTORS = [
  '#experiences li',
  PROJECT_CARD_SELECTOR,
  '#contact > div:last-child',
] as const;

/** Point of a card that the pointer hovers in the spotlight test, from its top left corner. */
export const SPOTLIGHT_POINT = { x: 50, y: 30 } as const;

/**
 * Point of a card that the mouse hovers in the tilt test, as fractions of its width and height
 * from its top left corner: near its top right corner, so that its right and top sides come
 * forward.
 */
export const TILT_POINT_FRACTIONS = { x: 0.85, y: 0.2 } as const;

/** Point of a 1440 x 900 screen beside the sections, which the mouse leaves a card for. */
export const AWAY_FROM_CARDS_POINT = { x: 20, y: 20 } as const;

/** Background canvas of the site, which follows the pointer (`PointerField`): its only canvas. */
export const POINTER_FIELD_SELECTOR = 'canvas';

/**
 * Point of a 1440 x 900 screen that the mouse moves to in the background test, and a corner far
 * enough from it that neither its dots nor its glow reach it.
 */
export const FIELD_POINTER = { x: 720, y: 450 } as const;
export const FIELD_FAR_CORNER = { x: 60, y: 60 } as const;

/** Half the side of the square of the canvas that the background test reads around a point. */
export const FIELD_AREA_HALF_SIDE_PX = 40;

/**
 * Screen widths, in pixels, at which the project cards stand in two columns, from the `tablet`
 * breakpoint (600), and a card shows less content than its neighbor, whose height it takes: a
 * tablet held upright (768), a laptop (1280), the width of the app container (1440) and a wider
 * screen (1920). At 1024 and 1199 px, the cards of each row happen to show as much.
 */
export const TWO_COLUMN_PROJECT_SCREEN_WIDTHS_PX = [768, 1280, 1440, 1920] as const;

/**
 * Screen widths, in pixels, of the desktop layout, at which the header is a column beside the
 * sections, as high as the screen, that shows its menu: the `desktop` breakpoint (1200), a laptop
 * (1280), the width of the app container (1440), then two screens wider than it (1920 and 2560).
 */
export const DESKTOP_SCREEN_WIDTHS_PX = [1200, 1280, 1440, 1920, 2560] as const;

/**
 * Screen widths, in pixels, below the `desktop` breakpoint, at which the header sits at the top of
 * the page and its menu behind the burger button: three phones (320, 375 and 414), a tablet held
 * upright (768) and sideways (1024), and the last pixel before the breakpoint (1199).
 */
export const MOBILE_SCREEN_WIDTHS_PX = [320, 375, 414, 768, 1024, 1199] as const;

/**
 * Screen height, in pixels, of the test of the sticky header on desktop: the height left to a page
 * on a 1366 × 768 laptop once the browser shows its bars, far shorter than the home page.
 */
export const STICKY_HEADER_SCREEN_HEIGHT_PX = 600;

/**
 * Largest distance, in pixels, allowed between two edges that should line up, such as the top of
 * the header on desktop and the top of the screen. Half a pixel lets through subpixel rounding, but
 * not a 1 px shift.
 */
export const MAX_ALIGNMENT_OFFSET_PX = 0.5;

/**
 * Name of the file that the CV link downloads in each language, the end of its URL (`CV_URLS`,
 * `src/constants/cv.ts`).
 */
export const CV_FILE_NAMES = {
  fr: 'CV - Adam Issoufi.pdf',
  en: 'CV - Adam Issoufi (EN).pdf',
} as const satisfies Record<Language, string>;

/**
 * Phones held sideways, on which the open mobile menu must show each of its links whole without
 * scrolling: the smallest still in use (568 × 320, an iPhone SE of the first generation) and a
 * common one (667 × 375, an iPhone 8).
 */
const LANDSCAPE_PHONE_SCREENS = [
  { width: 568, height: 320 },
  { width: 667, height: 375 },
] as const;

/**
 * Smallest height, in pixels, of a link that a finger taps: the target size that the Web Content
 * Accessibility Guidelines 2.2 require at level AA (success criterion 2.5.8).
 */
export const MIN_TARGET_SIZE_PX = 24;

/**
 * Smallest width and height, in pixels, of the area that a finger taps on a control of a touch
 * screen: the `finger-target` size of the theme, the target size that the guidelines recommend
 * for a finger (success criterion 2.5.5).
 */
export const FINGER_TARGET_SIZE_PX = Number.parseFloat(theme.sizes['finger-target']);

/**
 * Touch screens of the desktop layout, on which every control must take the taps of a finger over
 * {@link FINGER_TARGET_SIZE_PX} each way, as on those of {@link MOBILE_LAYOUT_SCREENS}: a touch
 * laptop (1280 × 800) and a tablet of 12.9 inches held sideways (1366 × 1024, an iPad Pro).
 */
export const DESKTOP_LAYOUT_TOUCH_SCREENS = [
  { width: 1280, height: 800 },
  { width: 1366, height: 1024 },
] as const;

/** Controls of a page that a finger taps: the links and the buttons. */
export const CONTROL_SELECTOR = 'a[href], button';

/**
 * Skip link of every page, which shows only once the keyboard focuses it, which a tap never does:
 * the browser test of the targets leaves it out.
 */
export const SKIP_LINK_SELECTOR = `a[href="#${MAIN_CONTENT_ID}"]`;

/**
 * Header of the site, right inside the app grid: at the top of the page below the `desktop`
 * breakpoint, then a column beside the sections, as high as the screen, which stays in place.
 */
export const SITE_HEADER_SELECTOR = '[data-testid="app"] > header';

/**
 * Screen lower than the open mobile menu, even compact, as a phone held sideways with the bars of
 * its browser shown: the menu must scroll to show each of its links whole.
 */
export const SHORTER_THAN_MENU_SCREEN = { width: 568, height: 240 } as const;

/**
 * Screens below the `desktop` breakpoint, on which the open mobile menu covers the page: phones
 * held upright (320 × 568, 375 × 667 and 414 × 896) and sideways ({@link LANDSCAPE_PHONE_SCREENS},
 * then 844 × 390, an iPhone 12), and tablets held upright (768 × 1024, an iPad) and sideways
 * (1024 × 768, an iPad, and 1180 × 820, an iPad Air).
 */
export const MOBILE_LAYOUT_SCREENS = [
  { width: 320, height: 568 },
  { width: 375, height: 667 },
  { width: 414, height: 896 },
  ...LANDSCAPE_PHONE_SCREENS,
  { width: 844, height: 390 },
  { width: 768, height: 1024 },
  { width: 1024, height: 768 },
  { width: 1180, height: 820 },
] as const;

/**
 * Screens at which the browser test of the language toggle of the header follows its links: a
 * phone held upright (375 × 667), with a tap, and a laptop (1440 × 900), with a click.
 */
export const LANGUAGE_TOGGLE_SCREENS = [
  { viewport: { width: 375, height: 667 }, hasTouch: true },
  { viewport: { width: 1440, height: 900 }, hasTouch: false },
] as const;

/**
 * Desktop screens at which the language toggle, at the bottom of the column of the header, stays
 * on screen while the page scrolls: a small laptop (1280 × 800), a laptop (1440 × 900) and a full
 * HD monitor (1920 × 1080).
 */
export const PINNED_LANGUAGE_TOGGLE_SCREENS = [
  { width: 1280, height: 800 },
  { width: 1440, height: 900 },
  { width: 1920, height: 1080 },
] as const;

/**
 * Scroll position of the page, in pixels, when the mobile menu opens over it: the page must still
 * be there once the menu closes.
 */
export const MENU_OPENING_SCROLL_Y_PX = 300;

/**
 * Screens at which the browser tests follow the links of the header with JavaScript off: a phone,
 * whose menu sits behind the links of the burger, and a laptop, whose menu is part of the column
 * of the header.
 */
export const NO_SCRIPT_SCREENS = [
  { width: 390, height: SCREEN_HEIGHT_PX, isMobileLayout: true },
  { width: 1280, height: SCREEN_HEIGHT_PX, isMobileLayout: false },
] as const;

/**
 * Distance, in pixels, of each wheel scroll or swipe of the browser tests: more than half a phone
 * screen, so that a page left free to scroll visibly moves.
 */
export const SCROLL_GESTURE_DISTANCE_PX = 600;

/**
 * Speed of the wheel scrolls and swipes of the browser tests, in pixels per second: fast, so that
 * each one lasts a fifth of a second.
 */
export const SCROLL_GESTURE_SPEED_PX_PER_S = 3000;

/**
 * Domains of Google that no page may request, nor any of their subdomains: the fonts and the APIs,
 * the analytics, the ads, the maps and the videos, YouTube and reCAPTCHA. The country domains of
 * the search engine, such as `google.fr`, are matched by {@link GOOGLE_COUNTRY_HOST_PATTERN}.
 */
export const GOOGLE_DOMAINS = [
  'google.com',
  'googleapis.com',
  'gstatic.com',
  'googleusercontent.com',
  'googletagmanager.com',
  'google-analytics.com',
  'googlesyndication.com',
  'googleadservices.com',
  'doubleclick.net',
  'googlevideo.com',
  'ggpht.com',
  'gvt1.com',
  'gvt2.com',
  'youtube.com',
  'youtube-nocookie.com',
  'ytimg.com',
  'recaptcha.net',
  'withgoogle.com',
  'app-measurement.com',
  'goo.gl',
  'g.co',
] as const;

/**
 * Host of a country domain of Google, or one of its subdomains: `google.fr`, `www.google.co.uk`,
 * `google.com.br`.
 */
export const GOOGLE_COUNTRY_HOST_PATTERN = /(?:^|\.)google\.(?:[a-z]{2,3}|com?\.[a-z]{2})$/i;

/** Dot that may end a fully qualified host name, such as `google.com.`. */
export const TRAILING_DOT_PATTERN = /\.$/;

/** Protocols of the requests that go to a host: the others, such as `data:`, go nowhere. */
export const NETWORK_PROTOCOLS = ['http:', 'https:', 'ws:', 'wss:'] as const;

/**
 * Screen widths, in pixels, at which the browser test of reduced motion opens the pages: a phone
 * (375), with the mobile menu, and a common desktop width (1440).
 */
export const REDUCED_MOTION_SCREEN_WIDTHS_PX = [375, 1440] as const;

/**
 * Screen widths, in pixels, at which the browser test of the project filters presses them: a
 * phone (390), whose cards stack, and a laptop (1440), with two columns of cards.
 */
export const PROJECT_FILTER_SCREEN_WIDTHS_PX = [390, 1440] as const;

/**
 * Screen widths, in pixels, at which the browser test of the logo of the header measures it: the
 * three boards of the design, a phone (390), a tablet (834) and a laptop (1440).
 */
export const LOGO_SCREEN_WIDTHS_PX = [390, 834, 1440] as const;

/**
 * Longest time, in milliseconds, that an animation or a transition may last with reduced motion,
 * its delay included: the `instant` duration of the theme (0.01 ms), with room for the rounding
 * of the browser, far shorter than a frame.
 */
export const INSTANT_ANIMATION_MAX_MS = 1;

/**
 * Message of the browser console about a security policy of the page: Chrome writes one for each
 * resource or inline code that the Content Security Policy blocks ("Loading the script '…'
 * violates the following Content Security Policy directive: …"), for a directive it cannot read,
 * and for a feature that the Permissions-Policy header denies or does not know.
 */
export const SECURITY_POLICY_MESSAGE_PATTERN =
  /content[ -]security[ -]policy|permissions[ -]policy/i;

/**
 * Function that the browser tests add to each page, through which the page reports to them each
 * `securitypolicyviolation` event, a resource or inline code that its Content Security Policy
 * blocked.
 */
export const REPORT_POLICY_VIOLATION_FUNCTION = 'reportSecurityPolicyViolation';

/**
 * Screen widths, in pixels, at which axe-core checks every page with {@link PAGE_AXE_RULES}: a
 * phone (375) and a tablet held upright (768) then sideways (1024), with the mobile menu closed
 * then open, a laptop (1280) and a common desktop width (1440), with the column of the header.
 */
export const AXE_SCREEN_WIDTHS_PX = [375, 768, 1024, 1280, 1440] as const;

/** Screen widths, in pixels, among {@link AXE_SCREEN_WIDTHS_PX}, that show the mobile menu. */
export const MENU_AXE_SCREEN_WIDTHS_PX = [375, 768, 1024] as const;

/**
 * Rule of axe-core that checks the contrast of each text against its background: 4.5:1, or 3:1 for
 * a large text, the level AA of the Web Content Accessibility Guidelines (success criterion 1.4.3).
 */
const COLOR_CONTRAST_RULE = 'color-contrast';

/**
 * Rule of axe-core that checks that the accessible name of a control given by `aria-label` or
 * `aria-labelledby` holds its visible text, so that a voice control user who says what they see
 * finds it (success criterion 2.5.3, Label in Name, level A). Experimental, so axe-core runs it
 * only when it is named.
 */
const LABEL_IN_NAME_RULE = 'label-content-name-mismatch';

/** Rules of axe-core that every page passes, at each of {@link AXE_SCREEN_WIDTHS_PX}. */
export const PAGE_AXE_RULES = [COLOR_CONTRAST_RULE, LABEL_IN_NAME_RULE] as const;

/**
 * Screen widths, in pixels, at which no page may show a text under the smallest font size of the
 * site (`MIN_FONT_SIZE_PX`, `src/theme/constants.ts`): the narrowest phones (320), a common phone
 * (375), a tablet held upright (768) then sideways (1024), two laptops (1280 and 1440), a screen
 * past the `wide` breakpoint (1920) and a large desktop screen (2560).
 */
export const TEXT_SIZE_SCREEN_WIDTHS_PX = [320, 375, 768, 1024, 1280, 1440, 1920, 2560] as const;

/**
 * Screen widths, in pixels, at which forced colors mode, such as a contrast theme of Windows, must
 * still show the active language and the link of the section on screen: a phone (375) and a common
 * desktop width (1440).
 */
export const FORCED_COLORS_SCREEN_WIDTHS_PX = [375, 1440] as const;

/**
 * Screen widths, in pixels, at which no screenshot of a project may be enlarged on a 2x screen: a
 * phone, with one column of cards (375), a tablet held sideways, with two (1024), a larger one,
 * near the widest screen without the left column, where the featured card is the widest (1180), the
 * width of the app container (1440), and a desktop screen wider than it (1920, as a 4K screen at
 * 200 %).
 */
export const SHARP_IMAGE_SCREEN_WIDTHS_PX = [375, 1024, 1180, 1440, 1920] as const;

/** Device pixels per CSS pixel of the screens of {@link SHARP_IMAGE_SCREEN_WIDTHS_PX}. */
export const HIGH_DENSITY_SCALE = 2;

/**
 * Most device pixels that a pixel of an image file may take on the screen, as `getImageEnlargement`
 * (`e2e/images.ts`) computes it: more, the screen enlarges the image, which then looks blurred.
 */
export const MAX_IMAGE_ENLARGEMENT = 1;

/** Width, in pixels, of the phone on which no image may download a file much wider than needed. */
export const LIGHT_IMAGE_SCREEN_WIDTH_PX = 375;

/**
 * Largest ratio between the width of the file that an image downloads and the width that it shows
 * at, on a screen of one device pixel per CSS pixel: a file twice as wide still serves a 2x screen.
 */
export const MAX_FILE_TO_SHOWN_WIDTH_RATIO = 2;

/**
 * Screen widths, in pixels, at which the `sizes` of the thumbnails must give the width of their
 * card: the narrowest phones still in use (320), a common phone (375), then each width where the
 * layout of the cards changes, and the pixel before it: two columns (600), the column of the
 * header (1200), where the fluid padding of the page starts to grow, a width where it grows
 * (1320), the app container (1440), where it stops, then a desktop screen wider than the
 * container (2560).
 */
export const THUMBNAIL_SIZES_SCREEN_WIDTHS_PX = [
  320, 375, 599, 600, 1199, 1200, 1320, 1439, 1440, 2560,
] as const;

/**
 * Largest difference, in pixels, allowed between the width that the `sizes` of a thumbnail gives
 * and the width it should give: the browser tells the first as the natural width of the `img`, a
 * whole number, while a card can take a fraction of a pixel.
 */
export const MAX_THUMBNAIL_SIZES_OFFSET_PX = 1;

/** Screen of the screenshot comparison, named after the device it stands for. */
interface VisualScreen {
  /** Kind of device, which the title of each test starts with, e.g. `tablet`. */
  name: string;
  /** Width of the screen, in pixels. */
  width: number;
  /** Height of the screen, in pixels, which sizes the column of the header on desktop. */
  height: number;
}

/**
 * Screens of the screenshot comparison (`e2e/pages.visual.ts`), those of the mockups of the
 * redesign: a common phone (390 × 844), a tablet held upright (834 × 1194), with the header at the
 * top of the page, then a laptop (1440 × 900), with the header in a column, and a desktop screen
 * wider than the app container (1920 × 1080).
 */
export const VISUAL_SCREENS: readonly VisualScreen[] = [
  { name: 'phone', width: 390, height: 844 },
  { name: 'tablet', width: 834, height: 1194 },
  { name: 'laptop', width: 1440, height: 900 },
  { name: 'desktop', width: 1920, height: 1080 },
];

/**
 * Time at which the clock of the screenshot comparison stands, so the year of the footer, which
 * reads today's date, reads the same from a run to the next: noon in the middle of a month, which
 * is the same month in every time zone.
 */
export const VISUAL_CLOCK_TIME = '2026-10-15T12:00:00Z';

/**
 * Reads the text of the `h1` of each page of the site in a language, by the folder of the page,
 * the not found page included: the build renders it in each page, and the browser shows it.
 */
export const PAGE_HEADINGS: Record<string, (translations: Translations) => string> = {
  Home: ({ home }) => home.heading,
  [LEGAL_PAGE.folder]: ({ legal }) => legal.title,
  [NOT_FOUND_FOLDER]: ({ errors }) => errors.notFound.title,
};

/**
 * Property of `window` where the hydration test keeps the elements that the build rendered in the
 * page, read before any script of the page runs, to check that React kept them.
 */
export const PRERENDERED_ELEMENTS_PROPERTY = '__prerenderedElements';

/**
 * Start of the name of the property that React gives each element that it renders or hydrates,
 * which tells a test that React has taken over the page.
 */
export const REACT_FIBER_KEY_PREFIX = '__reactFiber$';

/**
 * Types of the console messages that fail the hydration test: React reports a mismatch between the
 * page of the build and its own render as an error, and logs other problems as warnings.
 */
export const REPORTED_CONSOLE_TYPES: ReadonlySet<string> = new Set(['error', 'warning']);

/**
 * Text of the error that Chromium logs in the console for a resource served with the status 404,
 * as the not found page is.
 */
export const NOT_FOUND_STATUS_MESSAGE_PATTERN = /status of 404\b/;

/**
 * Months from the build to the clock of the visitor in the hydration test: over a year, so the year
 * of the footer and the years of React of the about section, which the build counts up to its own
 * date, read otherwise in the browser.
 */
export const VISITOR_MONTHS_AFTER_BUILD = 14;

/** URL of a tab before its first navigation commits. */
export const BLANK_PAGE_URL = 'about:blank';

/**
 * Time a navigation may take to commit, in milliseconds. After it, a tab still blank counts as a
 * navigation that WebKit lost, and the test of any other tab fails, before its own timeout. The
 * local server answers within milliseconds: the wide margin keeps a slow navigation from being
 * started twice, which WebKit bug 327297 warns about.
 */
export const NAVIGATION_COMMIT_TIMEOUT_MS = 10_000;

/**
 * Screens on which the browser test of the project animations opens the home page, those of the
 * mockups: a phone (390 × 844), whose first screen shows no card, and a laptop (1440 × 900), whose
 * first screen shows the Fanal card, which must wait for the end of the first load to show its
 * animation. Each one gives the width, in pixels, of the animation that the Fanal card shows there:
 * the 960 one under 520 px, where the card is narrower than 480 px, and the 1440 one beyond
 * (`docs/assets.md`).
 */
export const PROJECT_ANIMATION_SCREENS = [
  { width: 390, height: 844, featuredAnimationWidth: 960 },
  { width: 1440, height: 900, featuredAnimationWidth: 1440 },
] as const;

/**
 * Section that the browser test of the project animations jumps to, as the navigation does: the
 * one right after the projects, so that the smooth scroll slows down over the last cards and keeps
 * them on the screen the longest.
 */
export const ANIMATION_JUMP_TARGET_SELECTOR = '#experiences';

/**
 * Address of a file that the first load of a page waits for and React does not: an image or a
 * font, which the test of the project animations slows down.
 */
export const SLOW_ASSET_PATTERN = /\.(?:webp|woff2)$/;

/**
 * Time, in milliseconds, by which the test of the project animations slows down each image and
 * font, so the page still loads once React has taken it over, as on a slow network: the local
 * server answers so fast that the load ends before.
 */
export const SLOW_ASSET_DELAY_MS = 1_500;

/** Address of a file of the project animations, an animated AVIF image: `/fanal-960.avif`. */
export const ANIMATION_FILE_PATTERN = /\.avif$/;

/**
 * Width, in pixels, of the screenshot with which the browser test of the project animations
 * compares the first frame of each animation, scaled to its size: the narrowest one, which every
 * card has.
 */
export const FIRST_FRAME_SCREENSHOT_WIDTH_PX = 480;

/**
 * Largest difference of a color channel, out of 255, at which a pixel of the first frame of an
 * animation still counts as the one of its screenshot: the compression of both files blurs the
 * edges of the texts by less.
 */
export const SAME_PIXEL_TOLERANCE = 24;

/**
 * Largest share of the pixels of the first frame of an animation that may differ from the
 * screenshot of its card, so that the animation fades in over it without changing the picture.
 * Measured at 480 × 300 px: 0.05 % for the chess game, 0.2 % for Connect Four, 2.8 % for the
 * calculator, 1.2 % for Fanal, whose screenshot is a capture of the same screen at scale 2, and
 * 1.2 % for Pedalboards, against 15 to 25 % for a frame of another screen, 18 % for the former
 * screenshot of the chess card and 19 % for the former one of Pedalboards.
 */
export const MAX_FIRST_FRAME_DIFFERING_SHARE = 0.05;

/**
 * Sizes, in pixels, of the screens whose first view shows the job title and the link to the CV
 * without scrolling: a small phone, a small laptop and a larger one.
 */
export const FIRST_VIEW_SCREENS = [
  { width: 375, height: 667 },
  { width: 1280, height: 720 },
  { width: 1440, height: 900 },
] as const;

/**
 * Phone of the visitor whose path the browser tests play, from the first screen to the legal page:
 * a 375 px wide touch screen.
 */
export const VISITOR_PHONE = {
  viewport: { width: 375, height: 667 },
  hasTouch: true,
  isMobile: true,
} as const;

/** Screen, in pixels, where the texts are enlarged: the narrowest phone, with the least room. */
export const LARGE_TEXT_SCREEN = { width: 320, height: 667 } as const;

/** Factor of the sizes of the enlarged texts: 200 %, as WCAG 1.4.4 asks. */
export const LARGE_TEXT_SCALE = 2;

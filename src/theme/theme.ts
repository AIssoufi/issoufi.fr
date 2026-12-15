import {
  alphaVariants,
  blurs,
  breakpoints,
  durations,
  easings,
  fluidSpacing,
  fontFamilies,
  fontSizes,
  fontWeights,
  letterSpacings,
  lineHeights,
  measures,
  palette,
  radii,
  rgb,
  sizes,
  spacing,
  systemColors,
  zIndices,
} from './tokens.ts';

/**
 * Semantic colors, named by role; the borders of the theme read them too. Every text color keeps
 * 4.5:1 on `background` and on `surface`, which `theme.spec.jsx` checks.
 */
const colors = {
  /** Background of the page. */
  background: palette.ink950,
  /** Fill of the cards, the contact panel, the location badge and the current section link. */
  surface: palette.ink900,
  /** Dots of the pattern of the contact panel, barely lighter than `surface`. */
  'surface-pattern': palette.ink850,
  /** Hairline border of the cards and the panels, and rule after a section title. */
  border: palette.ink800,
  /** Border of a card under a pointer that hovers it, a little lighter. */
  'border-hover': palette.ink700,
  /** Border of the secondary buttons, the burger button and the technologies of the identity. */
  'border-control': palette.ink700,
  /** Border of a secondary button under a pointer that hovers it, a little lighter. */
  'border-control-hover': palette.ink600,
  /** Border of the card of the current job, and of the copy button of the contact once copied. */
  'border-current': palette.olive800,
  /** Main text and icons: name, titles, emphasized words, current section link. */
  foreground: palette.bone,
  /** Running text, descriptions, other section links and the footer: 6.7:1 on `background`. */
  'foreground-secondary': palette.gray450,
  /** Location and technologies of the identity. */
  'foreground-soft': palette.gray250,
  /**
   * Numbers of the other section links: dimmer than their labels, yet 4.8:1 on `background`. The
   * `#5a5a64` of the mockups reached only 2.9:1.
   */
  'foreground-muted': palette.gray500,
  /**
   * Lime accent of the fills: the primary buttons, the underline of the email address and the dot
   * of the location.
   */
  accent: palette.lime,
  /** Fill of a primary button under a pointer that hovers it, a little lighter. */
  'accent-hover': palette.lime300,
  /**
   * Accent of a text or an icon on the dark background, such as "senior", the section numbers or
   * the technologies: the same lime, 15:1 on `background` and 13:1 on `accent-surface`.
   */
  'accent-foreground': palette.lime,
  /** Dark olive fill of the technologies and of the badge of the current job. */
  'accent-surface': palette.olive950,
  /** Text on an `accent` fill, such as a primary button: the page background, 15.8:1. */
  'on-accent': palette.ink950,
  /**
   * Glows of the accent that follow the pointer: faint around the pointer on the background of the
   * page and on the fill of a card, bright on the border of a card, and transparent at the edge of
   * the glow of the page, which a canvas blends without darkening it as `transparent` would.
   */
  ...alphaVariants({ name: 'accent', rgb: rgb.lime, opacities: [0, 6, 10, 70] as const }),
  /**
   * Background over a picture: of the pause button of a project animation (72), and of the
   * full-screen mobile menu over the page (96).
   */
  ...alphaVariants({ name: 'background', rgb: rgb.ink950, opacities: [72, 96] as const }),
  /**
   * Active or selected state in forced colors mode, which removes the backgrounds and the borders
   * that show it otherwise, such as the current section link.
   */
  'forced-active': systemColors.highlight,
  /**
   * Text of an element that `forced-active` fills in forced colors mode, such as the pressed
   * project filter, readable on it in every palette of that mode.
   */
  'forced-active-text': systemColors.highlightText,
  /** Icon of a button in forced colors mode, as its text. */
  'forced-icon': systemColors.buttonText,
  /**
   * Colors of the CV, which `pnpm cv` prints in dark ink on white paper, the reverse of the site,
   * with the plum of its first design: kept apart from the colors of the pages, so that the site
   * can change its own without changing the PDF.
   */
  'cv-paper': palette.white,
  'cv-ink': palette.black,
  /** Translucent ink of the CV: its body text, then its dates and places. */
  ...alphaVariants({ name: 'cv-ink', rgb: rgb.black, opacities: [65, 80] as const }),
  /** Name, technologies of the header, section titles, companies, icons and bullet dots. */
  'cv-accent': palette.plum,
  /** Rule under each section title of the CV. */
  'cv-rule': palette.pink,
} as const;

/**
 * Semantic design tokens of the site, following the xstyled theme conventions (`colors`,
 * `space`, `fontSizes`, `radii`…). Styled-components read them with the `th` helpers of
 * `@xstyled/system`, e.g. `th.color('accent')` or `th.space(16)`. Every value comes
 * from the primitive scales of `tokens.ts`, which `theme.spec.jsx` checks; names describe roles.
 */
export const theme = {
  colors,
  space: {
    ...spacing,
    /** Side padding of the page on a phone. */
    page: spacing[20],
    /** Side padding of the page from the `tablet` breakpoint. */
    'page-tablet': spacing[48],
    /**
     * Side padding of the page from the `desktop` breakpoint: 64 px on a 1200 px wide screen, up to
     * the 120 px of the mockups from 1440 px, so that the content keeps its room in between.
     */
    'page-desktop': fluidSpacing['64-120'],
    /** Space between the left column and the sections, from the `desktop` breakpoint. */
    'sidebar-gap': spacing[88],
    /** Space between two experience cards, and between two project cards. */
    'card-gap': spacing[14],
    /** Room left above a section when a link of the section menu scrolls to it. */
    'section-scroll-margin': spacing[40],
    /** Distance between the centers of two bars of the burger icon of the mobile menu. */
    'burger-bar-gap': spacing[6],
  },
  sizes: {
    ...sizes,
    /** Largest width of the page, its side padding included. */
    container: sizes[1440],
    /** Width of the left column, which holds the identity and the section links on desktop. */
    sidebar: sizes[420],
    /** Radius of the glow that follows the pointer over a card (`pointerSpotlight`). */
    spotlight: sizes[320],
    /** Distance of the eye from a card that tilts under the pointer (`pointerTilt`). */
    'tilt-perspective': sizes[1000],
    /** Side of the box of the logo at the start of the identity, from the `tablet` breakpoint. */
    logo: sizes[40],
    /** Side of the box of the logo below the `tablet` breakpoint, as on a phone. */
    'logo-small': sizes[36],
    /** Side of the dot of the location badge. */
    'location-dot': sizes[7],
    /** Side of the icon of the button that copies the email address of the contact section. */
    'copy-icon': sizes[14],
    /** Side of the round button that pauses the animation of a project, then plays it again. */
    'animation-button': sizes[32],
    /** Side of the pause or play icon of that button. */
    'animation-button-icon': sizes[14],
    /**
     * Width of the slash between the two links of the language toggle, which the targets of the
     * links share: about three letters of its mono font, as ` / `.
     */
    'language-separator': sizes[22],
    /** Side of the burger button of the mobile menu. */
    'burger-icon': sizes[44],
    /** Length of each of the bars of the burger icon, their round ends included. */
    'burger-bar': sizes[16],
    /** Thickness of each bar of the burger icon. */
    'burger-bar-thickness': sizes[2],
    /**
     * Smallest side of a target that a finger taps, such as a link of the footer: 44 px, the size
     * that the Web Content Accessibility Guidelines recommend.
     */
    'finger-target': sizes[44],
    /** Largest width of the text of a status message, short enough to read at a glance. */
    message: measures[40],
  },
  fonts: {
    /** Running text, the titles of the experiences and the projects, and the buttons. */
    body: fontFamilies.inter,
    /** Name and job title of the owner, lead line of the about section and email address. */
    heading: fontFamilies.spaceGrotesk,
    /** Labels, section menu and titles, dates, technologies and code. */
    mono: fontFamilies.jetbrainsMono,
    /**
     * Font of the CV, which `pnpm cv` prints from the static files of `scripts/cv/fonts/`, apart
     * from the fonts of the pages.
     */
    cv: fontFamilies.montserrat,
  },
  fontSizes,
  fontWeights,
  letterSpacings: {
    ...letterSpacings,
    /** Name of the owner, set tight as a display text. */
    display: letterSpacings['-4'],
    /** Email address of the contact section. */
    heading: letterSpacings['-2'],
    /** Section titles and section links, in capitals. */
    label: letterSpacings[12],
  },
  lineHeights,
  radii: {
    0: radii[0],
    1: radii[1],
    2: radii[2],
    /** Box of the logo at the start of the identity. */
    logo: radii[10],
    /** Section links of the menu. */
    md: radii[12],
    /** Experience and project cards. */
    card: radii[18],
    /** Contact panel. */
    panel: radii[22],
    /** Fully rounded ends for buttons, badges and technologies. */
    pill: radii[60],
    circle: radii.half,
  },
  borderWidths: { thin: sizes[1], thick: sizes[2] },
  borders: {
    /** Hairline border of the cards and the panels. */
    card: `${sizes[1]} solid ${colors.border}`,
  },
  /** Background blurs for frosted-glass panels. Not an xstyled namespace: use `th('blurs.12')`. */
  blurs,
  durations: {
    ...durations,
    base: durations[200],
    /**
     * Near zero: what the reduced motion rule of `GlobalStyle` gives every animation and
     * transition, so they jump to their end, and a transition still sends its `transitionend`
     * event, which a zero duration would not start.
     */
    instant: durations[0.01],
    /** A card catching up with the pointer that tilts it (`pointerTilt`). */
    follow: durations[150],
    /** A card settling back flat once the pointer leaves it (`pointerTilt`). */
    settle: durations[700],
  },
  timingFunctions: {
    standard: easings.ease,
    linear: easings.linear,
    inOut: easings.easeInOut,
    /** Fast, then slows down: follows a moving target without lagging. */
    decelerate: easings.easeOutQuint,
    /** Overshoots its end, then settles back, like a spring. */
    spring: easings.easeOutBack,
    /**
     * Holds each step, then jumps to the next one with no fade, as the cursor of a terminal
     * blinks: the dot of the logo.
     */
    jump: easings.stepEnd,
  },
  zIndices: {
    /** Decorations behind their parent. */
    behind: zIndices[-1],
    base: zIndices[0],
    /** Local stacking inside a component. */
    raised: zIndices[1],
    /** Full-screen mobile menu. */
    overlay: zIndices[9],
    /** Identity and burger button, above the open mobile menu. */
    header: zIndices[11],
    /** Skip link, above everything while it has the focus. */
    skipLink: zIndices[12],
  },
  /** Breakpoints, in `em` so they follow the browser's font size. */
  screens: {
    /**
     * From this width, 600 px, the tablet layout: wider page padding, more padding in the job
     * cards and the projects in two columns.
     */
    tablet: breakpoints[37.5],
    /**
     * From this width, 1200 px, the desktop layout: the identity and the section links in a
     * sticky left column beside the sections. Below, the 420 px column would leave the sections
     * too narrow for two project cards.
     */
    desktop: breakpoints[75],
  },
  /**
   * Screen heights where the layout changes, in `em` like `screens`, kept apart from them since
   * xstyled reads `screens` as widths. Not an xstyled namespace: use `th('screenHeights.short')`.
   */
  screenHeights: {
    /**
     * Up to this height, 500 px at the default font size, as on a phone held sideways, the open
     * mobile menu is compact.
     */
    short: breakpoints[31.25],
  },
} as const;

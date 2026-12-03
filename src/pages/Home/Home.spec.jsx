import { act, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';

import i18n from '../../i18n/index.ts';
import { theme } from '../../theme/index.ts';
import { HOVER_POINTER_QUERY, REDUCED_MOTION_QUERY } from '../../theme/constants.ts';
import { declaredStyle, serializeCssValue } from '../../styleTestUtils.js';
import { getPage } from '../../utils/pages.ts';
import { readBackgroundImages } from '../testUtils.js';
import { Home } from './Home.tsx';
import { NON_BREAKING_SPACE } from './SplitWords/constants.ts';
import { HERO_TECHNOLOGIES, TECHNOLOGY_SEPARATOR } from './constants.ts';

/** Subtitle of the French home page, its no-break space read as a plain one. */
const SUBTITLE = 'SaaS, site e-commerce, site vitrine et design system';

/** Media query of the short screens, such as a phone held sideways. */
const SHORT_SCREEN_MEDIA_QUERY = `(max-height: ${theme.screenHeights.short})`;

/** Media query of the wide screens, from the `wide` breakpoint. */
const WIDE_MEDIA_QUERY = `(min-width: ${theme.screens.wide})`;

const renderHome = (path = '/') =>
  render(
    <MemoryRouter initialEntries={[path]}>
      <Home />
    </MemoryRouter>,
  );

describe('Home', () => {
  afterEach(async () => {
    await act(() => i18n.changeLanguage('fr'));
  });

  it('renders the job title, its technologies and the subtitle, as animated words', () => {
    renderHome();

    for (const word of ['Développeur', 'Fullstack', ...HERO_TECHNOLOGIES]) {
      expect(screen.getByText(word)).toBeInTheDocument();
    }
    // A no-break space holds "design system" together
    expect(screen.getByText(SUBTITLE).textContent).toBe(
      `SaaS, site e-commerce, site vitrine et design${NON_BREAKING_SPACE}system`,
    );
  });

  it.each([
    ['French', 'fr', 'Développeur Fullstack'],
    ['English', 'en', 'Fullstack Developer'],
  ])(
    'writes the job title, then the technologies between dots, in %s',
    async (_language, language, jobTitle) => {
      renderHome();
      await act(() => i18n.changeLanguage(language));
      const [jobTitleLine, stackLine] = screen.getByRole('heading', { level: 1 }).children;
      // The text of the page, its no-break spaces as plain ones
      const readWords = element => element.textContent.replace(/\s+/gu, ' ');

      expect(readWords(jobTitleLine)).toBe(jobTitle);
      expect(readWords(stackLine)).toBe('Node.js · TypeScript · React');
    },
  );

  it('hides the dots between the technologies from screen readers', () => {
    renderHome();
    const title = screen.getByRole('heading', { level: 1 });
    const separators = [...title.querySelectorAll('[aria-hidden="true"]')];

    expect(separators.map(({ textContent }) => textContent)).toEqual(
      Array(HERO_TECHNOLOGIES.length - 1).fill(`${NON_BREAKING_SPACE}${TECHNOLOGY_SEPARATOR}`),
    );
    expect(title).toHaveAccessibleName('Développeur Fullstack Node.js TypeScript React');
  });

  it('holds each technology with the dot after it, so that no line starts with a dot', () => {
    renderHome();
    const groups = HERO_TECHNOLOGIES.map(technology => screen.getByText(technology).parentElement);
    // The text of the page, its no-break spaces as plain ones
    const readWords = element => element.textContent.replace(/\s+/gu, ' ');

    expect(groups.map(readWords)).toEqual(['Node.js ·', 'TypeScript ·', 'React']);
    for (const group of groups) {
      expect(declaredStyle({ element: group, property: 'white-space' })).toBe('nowrap');
    }
    // The line may break at the plain space after a group
    expect(groups[0].nextSibling.textContent).toBe(' ');
  });

  it('balances the lines of the technologies and the subtitle, but not those of the job title', () => {
    renderHome();
    const title = screen.getByRole('heading', { level: 1 });
    const [jobTitleLine, stackLine] = title.children;
    const subtitle = screen.getByText(SUBTITLE);
    const textWrap = element => declaredStyle({ element, property: 'text-wrap' });

    expect(title.children).toHaveLength(2);
    expect(textWrap(jobTitleLine)).toBe('wrap');
    // The technologies keep the balance of every heading (GlobalStyle)
    expect(textWrap(stackLine)).toBe('');
    expect(textWrap(subtitle)).toBe('balance');
    for (const line of [jobTitleLine, stackLine]) {
      expect(getComputedStyle(line).display).toBe('block');
    }
  });

  it('sets the technologies smaller than the job title, in the line height of its words', () => {
    renderHome();
    const [jobTitleLine, stackLine] = screen.getByRole('heading', { level: 1 }).children;
    const style = ({ element, property }) => declaredStyle({ element, property });

    // Each line sets the size of its words, which declare none, and of its separators and spaces
    expect(style({ element: jobTitleLine, property: 'font-size' })).toBe(
      serializeCssValue({ property: 'font-size', value: theme.fontSizes['hero-title'] }),
    );
    expect(style({ element: stackLine, property: 'font-size' })).toBe(
      serializeCssValue({ property: 'font-size', value: theme.fontSizes['hero-stack'] }),
    );
    for (const word of ['Fullstack', 'React']) {
      expect(style({ element: screen.getByText(word), property: 'font-size' })).toBe('');
    }
    expect(style({ element: stackLine, property: 'line-height' })).toBe(
      style({ element: jobTitleLine, property: 'line-height' }),
    );
    expect(style({ element: stackLine, property: 'line-height' })).toBe(
      String(theme.lineHeights[120]),
    );
  });

  it('has a single main landmark and a single level 1 heading', () => {
    renderHome();

    expect(screen.getAllByRole('main')).toHaveLength(1);
    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1);
  });

  it('links to the projects and experiences pages', () => {
    renderHome();

    expect(screen.getByRole('link', { name: 'Voir mes projets' })).toHaveAttribute(
      'href',
      '/projects',
    );
    expect(screen.getByRole('link', { name: 'Expériences professionnelles' })).toHaveAttribute(
      'href',
      '/experiences',
    );
  });

  it('links to the English pages on the English home page', () => {
    renderHome('/en/');
    const [projectsLink, experiencesLink] = screen.getAllByRole('link');

    expect(projectsLink).toHaveAttribute('href', '/en/projects');
    expect(experiencesLink).toHaveAttribute('href', '/en/experiences');
  });

  it('sizes the hero with the screen, and tightens it on a short one', () => {
    renderHome();
    const title = screen.getByRole('heading', { level: 1 });
    const [jobTitleLine] = title.children;
    const intro = title.parentElement;
    const subtitle = screen.getByText(SUBTITLE);
    const buttons = screen.getByRole('link', { name: 'Voir mes projets' }).parentElement
      .parentElement;
    const fontSize = element => declaredStyle({ element, property: 'font-size' });
    const shortScreenStyle = ({ element, property }) =>
      declaredStyle({ element, property, media: SHORT_SCREEN_MEDIA_QUERY });

    expect(fontSize(jobTitleLine)).toBe(
      serializeCssValue({ property: 'font-size', value: theme.fontSizes['hero-title'] }),
    );
    expect(fontSize(title)).toBe(
      serializeCssValue({ property: 'font-size', value: theme.fontSizes['hero-text'] }),
    );
    expect(fontSize(subtitle)).toBe(
      serializeCssValue({ property: 'font-size', value: theme.fontSizes['hero-subtitle'] }),
    );
    // The largest width of the intro is in ems of the words of the job title
    expect(fontSize(intro)).toBe(fontSize(jobTitleLine));
    expect(declaredStyle({ element: intro, property: 'max-width' })).toBe(
      serializeCssValue({ property: 'max-width', value: theme.sizes['hero-intro'] }),
    );
    expect(declaredStyle({ element: buttons, property: 'padding-top' })).toBe(
      serializeCssValue({ property: 'padding-top', value: theme.space['hero-actions'] }),
    );
    expect(shortScreenStyle({ element: title, property: 'margin-bottom' })).toBe(theme.space[4]);
    expect(shortScreenStyle({ element: buttons, property: 'gap' })).toBe(theme.space[8]);
  });

  it('enlarges the labels of its buttons from the wide breakpoint, and leaves the hero fluid', () => {
    renderHome();
    const wideFontSize = element =>
      declaredStyle({ element, property: 'font-size', media: WIDE_MEDIA_QUERY });
    const buttons = screen.getAllByRole('link');

    expect(buttons).toHaveLength(2);
    buttons.forEach(button => {
      expect(declaredStyle({ element: button, property: 'font-size' })).toBe(theme.fontSizes[14]);
      expect(wideFontSize(button)).toBe(theme.fontSizes[16]);
    });
    // The title and the subtitle already grow with the screen
    expect(wideFontSize(screen.getByRole('heading', { level: 1 }))).toBe('');
    expect(wideFontSize(screen.getByText('React'))).toBe('');
    expect(wideFontSize(screen.getByText(SUBTITLE))).toBe('');
  });

  it('fits the buttons to narrow screens instead of widening the page', () => {
    // jsdom applies no media query, so these are the mobile styles
    renderHome();
    const links = screen.getAllByRole('link');

    expect(links).toHaveLength(2);
    links.forEach(link => {
      const style = getComputedStyle(link);
      expect(style.width).not.toBe('max-content');
      expect(style.minWidth).not.toBe('240px');
      expect(style.flexGrow).toBe('1');
      expect(style.padding).toBe('13px 20px');
      expect(style.textAlign).toBe('center');
    });
  });

  it('inverts the colors of the secondary button under a pointer that hovers, not those of the main one', () => {
    renderHome();
    const hoverStyle = ({ name, property, media = HOVER_POINTER_QUERY }) =>
      declaredStyle({
        element: screen.getByRole('link', { name }),
        property,
        pseudo: ':hover',
        media,
      });
    const secondaryHoverStyle = property =>
      hoverStyle({ name: 'Expériences professionnelles', property });
    const color = name => serializeCssValue({ property: 'color', value: theme.colors[name] });

    expect(secondaryHoverStyle('background-color')).toBe(color('foreground'));
    expect(secondaryHoverStyle('color')).toBe(color('background'));
    expect(secondaryHoverStyle('border-color')).toBe(color('foreground'));
    expect(hoverStyle({ name: 'Voir mes projets', property: 'background-color' })).toBe('');
    expect(hoverStyle({ name: 'Voir mes projets', property: 'color' })).toBe(color('foreground'));
    // A touch screen would keep the hover colors of the button tapped last
    expect(
      hoverStyle({ name: 'Expériences professionnelles', property: 'background-color', media: '' }),
    ).toBe('');
  });

  it('hides the cursor glow with reduced motion, and nothing else, since it follows no pointer', () => {
    const { container } = renderHome();

    const hiddenWithReducedMotion = [...container.querySelectorAll('*')].filter(
      element =>
        declaredStyle({ element, property: 'display', media: REDUCED_MOTION_QUERY }) === 'none',
    );

    expect(hiddenWithReducedMotion).toHaveLength(1);
    const glowStyle = getComputedStyle(hiddenWithReducedMotion[0]);
    expect(glowStyle.position).toBe('fixed');
    expect(glowStyle.pointerEvents).toBe('none');
    expect(glowStyle.display).not.toBe('none');
  });

  it('places the cursor glow off the screen in its style, as in the page that the build renders', () => {
    const { container } = renderHome();

    const [glow] = [...container.querySelectorAll('*')].filter(
      element =>
        declaredStyle({ element, property: 'display', media: REDUCED_MOTION_QUERY }) === 'none',
    );

    // Where the cursor follower starts it, its corner at -100 px minus its radius
    expect(declaredStyle({ element: glow, property: 'transform' })).toBe(
      'translate(-120px, -120px)',
    );
  });

  it('shows the background photo of its entry in PAGES, over its placeholder', () => {
    const { url, portraitUrl, placeholderUrl } = getPage('/').backgroundPhoto;
    renderHome();

    expect(readBackgroundImages(screen.getByRole('main'))).toEqual({
      image: `url("${url}"), url("${placeholderUrl}")`,
      portraitImage: `url("${portraitUrl}"), url("${placeholderUrl}")`,
    });
  });
});

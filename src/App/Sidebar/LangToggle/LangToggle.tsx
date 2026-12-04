import { Fragment, type MouseEvent } from 'react';
import { useTranslation } from 'react-i18next';
import { useLocation } from 'react-router';

import VisuallyHidden from '../../../components/VisuallyHidden/index.ts';
import { useIsHydrated } from '../../../hooks/useIsHydrated/index.ts';
import { useUrlLanguage } from '../../../hooks/useUrlLanguage/index.ts';
import { LANGUAGES } from '../../../i18n/constants.ts';
import { storeLanguage } from '../../../i18n/storage.ts';
import type { Language } from '../../../i18n/types.ts';
import { localizePath } from '../../../i18n/utils.ts';
import { LANGUAGE_NAMES } from './constants.ts';
import { getRenderedPagePath, isPlainClick } from './utils.ts';
import { LanguageLink, Separator, Wrapper } from './LangToggle.styled.ts';

/** Props of {@link LangToggle}. */
interface LangToggleProps {
  /** Class name, so that a parent can place the toggle with `styled(LangToggle)`. */
  className?: string;
}

/** Parameters of the click handler of a language link. */
interface SelectLanguageParams {
  /** Click on the link. */
  event: MouseEvent<HTMLAnchorElement>;
  /** Language of the link. */
  language: Language;
}

/**
 * FR/EN switch whose links lead to the same page in each language, `/` to `/en/` and back,
 * keeping the query string and the fragment, so the section stays (`/#projects` to
 * `/en/#projects`), as `FR / EN` in the mono capitals of the section menu, with the language of
 * the URL underlined in the accent. It sits in the header (see `Sidebar`), so that it stays on
 * screen on desktop. They are plain links, which work without
 * JavaScript and which crawlers follow; with it, the router follows them without reloading the
 * page, and the texts follow the new URL (see `UrlLanguage` in `src/App`). The chosen
 * language is also stored, so the root URL opens in it on the next visit (see
 * `src/i18n/storage.ts`); the language still changes, without being remembered, when the browser
 * blocks the storage. The link of the active language stays on the page, where a click only stores
 * the choice. Must be rendered inside a router.
 *
 * The page that the build renders knows no query string nor fragment, nor the path that its not
 * found page answers, whose links lead to the home of each language: the links get them once the
 * browser has hydrated the page (see `useIsHydrated`).
 *
 * Screen readers announce a group labelled in the active language, and each link with its visible
 * code then its language's own name, "FR – Français", pronounced in that language, and the active
 * one as the current one; the slash between them is hidden from them. The name starts with the
 * visible text, so that a voice control user who says "EN" finds the link (WCAG 2.5.3, Label in
 * Name).
 */
const LangToggle = ({ className }: LangToggleProps) => {
  const { t } = useTranslation();
  const { pathname, search, hash } = useLocation();
  const isHydrated = useIsHydrated();
  const activeLanguage = useUrlLanguage();
  // The build knows the page, not the URL that the visitor typed
  const currentPath = isHydrated ? pathname : getRenderedPagePath(pathname);
  const queryAndFragment = isHydrated ? `${search}${hash}` : '';

  const selectLanguage = ({ event, language }: SelectLanguageParams) => {
    storeLanguage(language);
    // The router would load the current page again, and move the focus to its heading
    const staysOnPage = language === activeLanguage && isPlainClick(event);
    if (staysOnPage) event.preventDefault();
  };

  return (
    <Wrapper
      className={className}
      role="group"
      aria-label={t('langToggle.label')}
    >
      {LANGUAGES.map((lang, index) => {
        const isActive = activeLanguage === lang;
        const ariaCurrent = isActive ? 'true' : undefined;
        const isFirst = index === 0;

        return (
          <Fragment key={lang}>
            {!isFirst && <Separator aria-hidden="true">/</Separator>}
            <LanguageLink
              to={`${localizePath({ path: currentPath, language: lang })}${queryAndFragment}`}
              lang={lang}
              hrefLang={lang}
              aria-current={ariaCurrent}
              $active={isActive}
              onClick={event => selectLanguage({ event, language: lang })}
            >
              {/* The space stays out of the hidden text, whose edge spaces some engines drop from
                the name, as jsdom does: the name reads "FR – Français" in each of them */}
              {lang.toUpperCase()} <VisuallyHidden>– {LANGUAGE_NAMES[lang]}</VisuallyHidden>
            </LanguageLink>
          </Fragment>
        );
      })}
    </Wrapper>
  );
};

export default LangToggle;

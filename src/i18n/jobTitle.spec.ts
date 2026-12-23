import { removeTranslationTags } from '../utils/strings.ts';
import { APP_TRANSLATIONS, LANGUAGES } from './constants.ts';

describe.each(LANGUAGES)('job title in %s', language => {
  const { about, home, identity, meta } = APP_TRANSLATIONS[language];

  it.each([
    ['tab title', meta.home.title],
    ['description', meta.home.description],
    ['text of the link preview image', meta.ogImageAlt],
    ['name of the installed app', meta.webApp.name],
    ['description of the installed app', meta.webApp.description],
    ['heading of the home page', home.heading],
  ])('is the one of the first screen, whatever its case, in the %s', (_, text) => {
    expect(text.toLowerCase()).toContain(removeTranslationTags(identity.title).toLowerCase());
  });

  it('comes with a sentence without tags, which the CV prints as it is', () => {
    expect(removeTranslationTags(identity.interest)).toBe(identity.interest);
  });

  it('comes with a sentence that the About section does not repeat', () => {
    Object.values(about).forEach(text =>
      expect(removeTranslationTags(text)).not.toContain(identity.interest),
    );
  });
});

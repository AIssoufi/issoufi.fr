import { removeTranslationTags } from '../../../src/utils/strings.ts';
import { CV_SOURCES } from '../testUtils.js';
import { buildCvContents } from './languages.mjs';

describe('buildCvContents', () => {
  it('builds one CV per language of the site, in its order', async () => {
    const contents = await buildCvContents(CV_SOURCES);

    expect(contents.map(({ language }) => language)).toEqual(['fr', 'en']);
  });

  it('writes each CV with the texts of its language', async () => {
    const [french, english] = await buildCvContents(CV_SOURCES);

    expect(french.jobTitle).toBe('Développeur Fullstack Senior');
    expect(english.jobTitle).toBe('Senior Fullstack Developer');
    expect(french.experiences.title).toBe('Expériences');
    expect(english.experiences.title).toBe('Experience');
    expect(french.spokenLanguages.title).toBe('Langues');
    expect(english.spokenLanguages.title).toBe('Languages');
  });

  it('names the job of the home page, whatever the case, in the title and the subject', async () => {
    const contents = await buildCvContents(CV_SOURCES);

    contents.forEach(({ language, jobTitle, subject }) => {
      const { title } = CV_SOURCES.translations[language].identity;
      const siteJobTitle = removeTranslationTags(title).toLowerCase();

      expect(jobTitle.toLowerCase()).toBe(siteJobTitle);
      expect(subject.toLowerCase()).toContain(siteJobTitle);
    });
  });

  it('starts the title of each job with the one of the home page, whatever the case', async () => {
    const contents = await buildCvContents(CV_SOURCES);
    const shownCompanies = CV_SOURCES.experiences.experiences.filter(
      ({ cvHidden }) => cvHidden !== true,
    );

    contents.forEach(({ language, experiences }) => {
      const { jobs } = CV_SOURCES.translations[language].experiences;

      shownCompanies.forEach(({ id }, index) => {
        const [{ title }] = experiences.items[index].roles;
        const [jobTitle] = title.split(' (');

        expect(jobTitle.toLowerCase()).toBe(jobs[id].title.toLowerCase());
      });
    });
  });

  // The site owner decided it: the profile starts with his team, and gives no length of experience
  it('opens the profile of each CV with the core team, without a length of experience', async () => {
    const [french, english] = await buildCvContents(CV_SOURCES);

    expect(french.profile.paragraphs[0]).toMatch(/^Au sein de l’équipe core chez Sewan Groupe, /);
    expect(english.profile.paragraphs[0]).toMatch(/^In the core team at Sewan Groupe, /);
    [french, english].forEach(({ profile }) => {
      expect(profile.paragraphs.join(' ')).not.toMatch(/\b(ans|years|expérience|experience)\b/i);
    });
  });

  it('leaves out of each CV the companies that the Experiences page shows alone', async () => {
    const [french, english] = await buildCvContents(CV_SOURCES);
    const companies = CV_SOURCES.experiences.experiences;
    const shownCompanies = companies.filter(({ cvHidden }) => cvHidden !== true);

    expect(shownCompanies.length).toBeLessThan(companies.length);
    [french, english].forEach(({ experiences }) => {
      expect(experiences.items).toHaveLength(shownCompanies.length);
      expect(experiences.items.map(({ company }) => company)).not.toContain('Beepeers');
    });
  });

  it('links each CV to the home page of its language', async () => {
    const [french, english] = await buildCvContents(CV_SOURCES);

    expect(french.profiles[0]).toEqual({
      text: 'issoufi.fr',
      url: 'https://issoufi.fr/',
      icon: 'site',
    });
    expect(english.profiles[0]).toEqual({
      text: 'issoufi.fr',
      url: 'https://issoufi.fr/en/',
      icon: 'site',
    });
  });

  it('writes the French text of a key that English lacks, as the site does', async () => {
    const translations = { ...CV_SOURCES.translations, en: { ...CV_SOURCES.translations.en } };
    translations.en.exp = { ...translations.en.exp, pageTitle: undefined };

    const [, english] = await buildCvContents({ ...CV_SOURCES, translations });

    expect(english.experiences.title).toBe('Expériences');
  });

  it('builds no CV when the site has no language', async () => {
    expect(await buildCvContents({ ...CV_SOURCES, languages: [] })).toEqual([]);
  });

  it.each([undefined, null, {}, { experiences: 'Sewan' }])(
    'lists no experience for the data %j',
    async experiences => {
      const [french] = await buildCvContents({ ...CV_SOURCES, experiences });

      expect(french.experiences.items).toEqual([]);
    },
  );
});

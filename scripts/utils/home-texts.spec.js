import { LANGUAGES } from '../../src/i18n/constants.ts';
import { en } from '../../src/i18n/en.ts';
import { fr } from '../../src/i18n/fr.ts';
import { NON_BREAKING_SPACE } from '../../src/pages/Home/SplitWords/constants.ts';
import { HERO_TECHNOLOGIES as HOME_HERO_TECHNOLOGIES } from '../../src/pages/Home/constants.ts';
import { SITE_URL } from '../../src/utils/pages.ts';
import { HERO_TECHNOLOGIES, TRANSLATION_MODULES } from './constants.mjs';
import { findMissingTexts, getAuthorName, getHomeTexts } from './home-texts.mjs';

/** Technologies under the job title of the home page, in order. */
const STACK = ['Node.js', 'TypeScript', 'React'];

describe('getAuthorName', () => {
  it('reads the name before the job title', () => {
    expect(
      getAuthorName({
        pageTitle: 'ADAM Issoufi - Développeur Fullstack',
        jobTitle: 'Développeur Fullstack',
      }),
    ).toBe('ADAM Issoufi');
  });

  it('reads the name in the French title of the home page', () => {
    expect(getAuthorName({ pageTitle: fr.meta.home.title, jobTitle: fr.home.title1 })).toBe(
      'ADAM Issoufi',
    );
  });

  it('reads the name in the English title of the home page', () => {
    expect(getAuthorName({ pageTitle: en.meta.home.title, jobTitle: en.home.title1 })).toBe(
      'ADAM Issoufi',
    );
  });

  it('removes the spaces around the name', () => {
    expect(getAuthorName({ pageTitle: '  ADAM Issoufi  - Dev', jobTitle: 'Dev' })).toBe(
      'ADAM Issoufi',
    );
  });

  it.each([
    ['another job title', 'ADAM Issoufi - Développeur', 'Designer'],
    ['the job title first', 'Développeur - ADAM Issoufi', 'Développeur'],
    ['no separator', 'ADAM Issoufi Développeur', 'Développeur'],
    ['an empty job title', 'ADAM Issoufi - ', ''],
    ['an empty title', '', 'Développeur'],
  ])('gives no name for %s', (_, pageTitle, jobTitle) => {
    expect(getAuthorName({ pageTitle, jobTitle })).toBe('');
  });

  it.each([
    [undefined, 'Développeur'],
    [null, 'Développeur'],
    [42, 'Développeur'],
    ['ADAM Issoufi - Développeur', undefined],
    ['ADAM Issoufi - Développeur', {}],
  ])('gives no name for the title %j and the job title %j', (pageTitle, jobTitle) => {
    expect(getAuthorName({ pageTitle, jobTitle })).toBe('');
  });
});

describe('getHomeTexts', () => {
  it('reads the texts of the home page in the French translations', () => {
    expect(getHomeTexts({ translations: fr, siteUrl: SITE_URL })).toEqual({
      logo: 'AI',
      name: 'ADAM Issoufi',
      jobTitle: 'Développeur Fullstack',
      stack: STACK,
      subtitle: `SaaS, site e-commerce, site vitrine et design${NON_BREAKING_SPACE}system`,
      site: 'issoufi.fr',
    });
  });

  it('reads the texts of the home page in the English translations', () => {
    expect(getHomeTexts({ translations: en, siteUrl: SITE_URL })).toEqual({
      logo: 'AI',
      name: 'ADAM Issoufi',
      jobTitle: 'Fullstack Developer',
      stack: STACK,
      subtitle: `SaaS, e-commerce sites, showcase sites and design${NON_BREAKING_SPACE}systems`,
      site: 'issoufi.fr',
    });
  });

  it.each([
    ['https://issoufi.fr/', 'issoufi.fr'],
    ['https://www.issoufi.fr/projects', 'www.issoufi.fr'],
    ['http://localhost:4173', 'localhost:4173'],
  ])('reads the domain of %s', (siteUrl, expected) => {
    expect(getHomeTexts({ translations: fr, siteUrl }).site).toBe(expected);
  });

  it.each(['issoufi.fr', '', undefined, null, 42])('gives no domain for %j', siteUrl => {
    expect(getHomeTexts({ translations: fr, siteUrl }).site).toBe('');
  });

  it.each([undefined, null, {}, 'fr', { home: null, meta: 42 }])(
    'gives empty texts, but the logo and the technologies, for the translations %j',
    translations => {
      const texts = getHomeTexts({ translations, siteUrl: SITE_URL });

      expect(texts).toMatchObject({ logo: 'AI', name: '', jobTitle: '', subtitle: '' });
      expect(texts.stack).toEqual(STACK);
    },
  );

  it('gives an empty text for a translation that is not a string', () => {
    const translations = { ...fr, home: { ...fr.home, subtitle: 42, title1: null } };
    const texts = getHomeTexts({ translations, siteUrl: SITE_URL });

    expect(texts.subtitle).toBe('');
    expect(texts.jobTitle).toBe('');
  });

  it('gives a copy of the technologies, which a change leaves the shared list as it was', () => {
    const texts = getHomeTexts({ translations: fr, siteUrl: SITE_URL });

    texts.stack.push('Vue');

    expect(HERO_TECHNOLOGIES).toEqual(STACK);
  });
});

describe('findMissingTexts', () => {
  const texts = getHomeTexts({ translations: fr, siteUrl: SITE_URL });

  it.each([
    ['French', fr],
    ['English', en],
  ])('finds none in the %s translations', (_, translations) => {
    expect(findMissingTexts(getHomeTexts({ translations, siteUrl: SITE_URL }))).toEqual([]);
  });

  it.each([
    ['empty', ''],
    ['blank', '   '],
  ])('reports a text that is %s', (_, subtitle) => {
    expect(findMissingTexts({ ...texts, subtitle })).toEqual(['subtitle']);
  });

  it('reports every missing text, in order', () => {
    expect(findMissingTexts({ ...texts, name: '', site: '' })).toEqual(['name', 'site']);
  });

  it('reports the technologies when there are none', () => {
    expect(findMissingTexts({ ...texts, stack: [] })).toEqual(['stack']);
  });

  it.each([
    ['empty', ''],
    ['blank', '   '],
  ])('reports the technologies when one of them is %s', (_, technology) => {
    expect(findMissingTexts({ ...texts, stack: ['Node.js', technology, 'React'] })).toEqual([
      'stack',
    ]);
  });

  it('reports every text of empty translations, but the technologies', () => {
    const emptyTexts = getHomeTexts({ translations: {}, siteUrl: '' });

    expect(findMissingTexts(emptyTexts)).toEqual(['name', 'jobTitle', 'subtitle', 'site']);
  });
});

describe('HERO_TECHNOLOGIES', () => {
  it('lists the technologies of the home page, in order', () => {
    expect(HERO_TECHNOLOGIES).toEqual([...HOME_HERO_TECHNOLOGIES]);
  });
});

describe('TRANSLATION_MODULES', () => {
  /** Sorts a list of language codes, so lists in another order compare equal. */
  const sortLanguages = languages => [...languages].sort();

  it('names a module for every language of the site', () => {
    expect(sortLanguages(Object.keys(TRANSLATION_MODULES))).toEqual(sortLanguages(LANGUAGES));
  });

  it.each(Object.entries(TRANSLATION_MODULES))(
    'reads every text of the home page in the %s module, under the code of its language',
    async (language, id) => {
      const module = await import(/* @vite-ignore */ `../..${id}`);
      const texts = getHomeTexts({ translations: module[language], siteUrl: SITE_URL });

      expect(findMissingTexts(texts)).toEqual([]);
    },
  );
});

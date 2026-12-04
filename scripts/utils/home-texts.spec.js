import { IDENTITY_TECHNOLOGIES as SITE_IDENTITY_TECHNOLOGIES } from '../../src/App/Sidebar/Identity/constants.ts';
import { LANGUAGES } from '../../src/i18n/constants.ts';
import { en } from '../../src/i18n/en.ts';
import { fr } from '../../src/i18n/fr.ts';
import { SITE_URL } from '../../src/utils/pages.ts';
import { IDENTITY_TECHNOLOGIES, TRANSLATION_MODULES } from './constants.mjs';
import { findMissingTexts, getHomeTexts } from './home-texts.mjs';

/** Main technologies of the identity, in order. */
const STACK = ['Node.js', 'TypeScript', 'React'];

describe('getHomeTexts', () => {
  it('reads the texts of the identity in the French translations', () => {
    expect(getHomeTexts({ translations: fr, siteUrl: SITE_URL })).toEqual({
      location: 'Paris, France',
      name: 'Issoufi ADAM',
      jobTitle: 'Développeur fullstack <accent>senior</accent>',
      stack: STACK,
      site: 'issoufi.fr',
    });
  });

  it('reads the texts of the identity in the English translations', () => {
    expect(getHomeTexts({ translations: en, siteUrl: SITE_URL })).toEqual({
      location: 'Paris, France',
      name: 'Issoufi ADAM',
      jobTitle: '<accent>Senior</accent> fullstack developer',
      stack: STACK,
      site: 'issoufi.fr',
    });
  });

  it.each([
    ['https://issoufi.fr/', 'issoufi.fr'],
    ['https://www.issoufi.fr/en/', 'www.issoufi.fr'],
    ['http://localhost:4173', 'localhost:4173'],
  ])('reads the domain of %s', (siteUrl, expected) => {
    expect(getHomeTexts({ translations: fr, siteUrl }).site).toBe(expected);
  });

  it.each(['issoufi.fr', '', undefined, null, 42])('gives no domain for %j', siteUrl => {
    expect(getHomeTexts({ translations: fr, siteUrl }).site).toBe('');
  });

  it.each([undefined, null, {}, 'fr', { identity: null, meta: 42 }])(
    'gives empty texts, but the technologies, for the translations %j',
    translations => {
      const texts = getHomeTexts({ translations, siteUrl: SITE_URL });

      expect(texts).toMatchObject({ location: '', name: '', jobTitle: '' });
      expect(texts.stack).toEqual(STACK);
    },
  );

  it('gives an empty text for a translation that is not a string', () => {
    const translations = {
      ...fr,
      meta: { ...fr.meta, ownerName: ['ADAM', 'Issoufi'] },
      identity: { ...fr.identity, location: 42, title: null },
    };
    const texts = getHomeTexts({ translations, siteUrl: SITE_URL });

    expect(texts).toMatchObject({ location: '', name: '', jobTitle: '' });
  });

  it('gives a copy of the technologies, which a change leaves the shared list as it was', () => {
    const texts = getHomeTexts({ translations: fr, siteUrl: SITE_URL });

    texts.stack.push('Vue');

    expect(IDENTITY_TECHNOLOGIES).toEqual(STACK);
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
  ])('reports a text that is %s', (_, location) => {
    expect(findMissingTexts({ ...texts, location })).toEqual(['location']);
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

    expect(findMissingTexts(emptyTexts)).toEqual(['location', 'name', 'jobTitle', 'site']);
  });
});

describe('IDENTITY_TECHNOLOGIES', () => {
  it('lists the technologies of the identity of the site, in order', () => {
    expect(IDENTITY_TECHNOLOGIES).toEqual([...SITE_IDENTITY_TECHNOLOGIES]);
  });
});

describe('TRANSLATION_MODULES', () => {
  /** Sorts a list of language codes, so lists in another order compare equal. */
  const sortLanguages = languages => [...languages].sort();

  it('names a module for every language of the site', () => {
    expect(sortLanguages(Object.keys(TRANSLATION_MODULES))).toEqual(sortLanguages(LANGUAGES));
  });

  it.each(Object.entries(TRANSLATION_MODULES))(
    'reads every text of the identity in the %s module, under the code of its language',
    async (language, id) => {
      const module = await import(/* @vite-ignore */ `../..${id}`);
      const texts = getHomeTexts({ translations: module[language], siteUrl: SITE_URL });

      expect(findMissingTexts(texts)).toEqual([]);
    },
  );
});

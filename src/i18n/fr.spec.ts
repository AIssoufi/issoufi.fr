import { fr } from './fr.ts';
import { getEntries } from './testUtils.ts';

/**
 * A colon, semicolon, question or exclamation mark with neither a no-break space nor another mark
 * (as in "?!") before it.
 */
const PUNCTUATION_WITHOUT_NO_BREAK_SPACE = /(^|[^\u00a0\u202f:;?!])[:;?!]/;
/** A colon after a narrow no-break space, instead of the full-width one French puts there. */
const NARROW_SPACE_BEFORE_COLON = /\u202f:/;
/** A semicolon, question or exclamation mark after a full-width no-break space, not a narrow. */
const FULL_SPACE_BEFORE_SHORT_PUNCTUATION = /\u00a0[;?!]/;
/** A straight apostrophe, instead of the typographic one (’). */
const STRAIGHT_APOSTROPHE = /'/;

/** Keys of the French translations whose text matches a pattern. */
const getKeysMatching = (pattern: RegExp) =>
  getEntries({ value: fr })
    .filter(([, text]) => pattern.test(text))
    .map(([key]) => key);

describe('fr', () => {
  it('finds every nested translation', () => {
    expect(getEntries({ value: fr })).toContainEqual(['home.title1', 'Développeur Fullstack']);
  });

  it('uses typographic apostrophes only', () => {
    expect(getKeysMatching(STRAIGHT_APOSTROPHE)).toEqual([]);
    expect(fr.errors.backHome).toBe('Retour à l’accueil');
  });

  it('keeps colons, semicolons, question and exclamation marks on the line of their word', () => {
    expect(getKeysMatching(PUNCTUATION_WITHOUT_NO_BREAK_SPACE)).toEqual([]);
  });

  it('puts a full no-break space before a colon', () => {
    expect(getKeysMatching(NARROW_SPACE_BEFORE_COLON)).toEqual([]);
    expect(fr.exp.beepeers.proj1B1).toBe('Conception\u00a0: maquettes des écrans, architecture');
  });

  it('puts a narrow no-break space before a semicolon, a question or an exclamation mark', () => {
    expect(getKeysMatching(FULL_SPACE_BEFORE_SHORT_PUNCTUATION)).toEqual([]);
    expect(fr.exp.beepeers.proj1B2).toBe(
      'Réalisation en React, en partie à partir de composants existants\u202f; réservation de billet et d’hôtel (Fasticket) et paiement par carte bancaire (Weezevent)',
    );
  });
});

describe('PUNCTUATION_WITHOUT_NO_BREAK_SPACE', () => {
  it.each([
    'Vraiment\u202f?!',
    'Quoi\u202f!?',
    'transverse\u00a0: store',
    'Cette page n’existe pas.',
  ])('accepts %j', text => {
    expect(text).not.toMatch(PUNCTUATION_WITHOUT_NO_BREAK_SPACE);
  });

  it.each([':début', 'transverse: store', 'transverse : store', 'Vraiment?!', 'Vraiment ?!'])(
    'catches %j',
    text => {
      expect(text).toMatch(PUNCTUATION_WITHOUT_NO_BREAK_SPACE);
    },
  );
});

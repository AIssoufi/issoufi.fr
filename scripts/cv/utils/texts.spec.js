import { CV_SOURCES } from '../testUtils.js';
import { buildCvContents } from './languages.mjs';
import { findMissingCvTexts, findUnwrittenKeywords, listCvLinks, listCvTexts } from './texts.mjs';

const [FRENCH_CV, ENGLISH_CV] = await buildCvContents(CV_SOURCES);

/** A small CV, with every kind of text. */
const CONTENT = {
  language: 'fr',
  title: 'CV - ADAM Issoufi - Développeur',
  subject: 'Développeur front-end',
  keywords: ['React', 'Tests unitaires'],
  labelSeparator: ' : ',
  conjunction: ' et ',
  name: 'ADAM Issoufi',
  jobTitle: 'Développeur',
  stack: ['Node.js', 'TypeScript'],
  contacts: [
    { text: 'adam@example.com', url: 'mailto:adam@example.com' },
    { text: 'Massy (91)', url: '' },
  ],
  profiles: [{ text: 'github.com/AIssoufi', url: 'https://github.com/AIssoufi' }],
  profile: {
    title: 'Profil',
    paragraphs: ['Développeur front-end', 'Mon site est développé par des agents'],
  },
  experiences: {
    title: 'Expériences',
    items: [
      {
        company: 'Acme',
        roles: [
          {
            title: 'Développeur',
            titleLanguage: '',
            start: 'juin 2021',
            end: 'Aujourd’hui',
            intro: [
              { text: 'Développement de ', isStrong: false },
              { text: 'Rocket', isStrong: true },
            ],
            bullets: [
              [{ text: 'Premier point', isStrong: false }],
              [
                { text: 'Fusée', isStrong: true },
                { text: ' : ', isStrong: false },
                { text: 'Une fusée', isStrong: false },
              ],
            ],
            technologies: ['React.js'],
          },
        ],
      },
    ],
  },
  skills: {
    title: 'Compétences',
    items: [{ category: 'Qualité', items: ['Tests unitaires', 'Revue de code'] }],
  },
  education: {
    title: 'Formation',
    items: [{ degree: 'DUT', period: '2014 – 2016', school: 'IUT de Nice' }],
  },
  spokenLanguages: {
    title: 'Langues',
    items: [{ language: 'Français', level: 'langue maternelle' }],
  },
};

const [ACME] = CONTENT.experiences.items;
const [ROLE] = ACME.roles;

describe('listCvTexts', () => {
  it('lists every text in the order of the page, a paragraph made of pieces as one text', () => {
    expect(listCvTexts(CONTENT)).toEqual([
      'ADAM Issoufi',
      'Développeur',
      'Node.js',
      'TypeScript',
      'adam@example.com',
      'Massy (91)',
      'github.com/AIssoufi',
      'Profil',
      'Développeur front-end',
      'Mon site est développé par des agents',
      'Expériences',
      'Acme',
      'Développeur',
      'juin 2021',
      'Aujourd’hui',
      'Développement de Rocket',
      'Premier point',
      'Fusée : Une fusée',
      'React.js',
      'Compétences',
      'Qualité',
      'Tests unitaires',
      'Revue de code',
      'Formation',
      'DUT',
      '2014 – 2016',
      'IUT de Nice',
      'Langues',
      'Français',
      'langue maternelle',
    ]);
  });

  it('lists the name of a company before each of its roles, and never for a company without', () => {
    const content = {
      ...CONTENT,
      experiences: {
        ...CONTENT.experiences,
        items: [
          { ...ACME, roles: [ROLE, { ...ROLE, title: 'Stagiaire' }] },
          { ...ACME, company: 'Initech', roles: [] },
        ],
      },
    };
    const texts = listCvTexts(content);

    expect(texts.filter(text => text === 'Acme')).toHaveLength(2);
    expect(texts.indexOf('Stagiaire')).toBeGreaterThan(texts.lastIndexOf('Acme'));
    expect(texts).not.toContain('Initech');
  });

  it('leaves out the blank texts, such as a language without level', () => {
    const content = {
      ...CONTENT,
      spokenLanguages: { ...CONTENT.spokenLanguages, items: [{ language: 'Anglais', level: '' }] },
    };

    expect(listCvTexts(content).slice(-2)).toEqual(['Langues', 'Anglais']);
  });

  it.each([
    ['French', FRENCH_CV],
    ['English', ENGLISH_CV],
  ])('lists every bullet point of the %s experiences', (_language, content) => {
    const texts = listCvTexts(content);
    const bullets = content.experiences.items.flatMap(({ roles }) =>
      roles.flatMap(({ bullets: roleBullets }) =>
        roleBullets.map(segments => segments.map(({ text }) => text).join('')),
      ),
    );

    expect(bullets.length).toBeGreaterThan(0);
    bullets.forEach(bullet => expect(texts).toContain(bullet));
  });
});

describe('listCvLinks', () => {
  it('lists the contact details and the profiles that are links', () => {
    expect(listCvLinks(CONTENT)).toEqual([
      'mailto:adam@example.com',
      'https://github.com/AIssoufi',
    ]);
  });

  it('lists the links of the real French CV', () => {
    expect(listCvLinks(FRENCH_CV)).toEqual([
      'mailto:contact@issoufi.fr',
      'tel:+33695758632',
      'https://issoufi.fr/',
      'https://www.linkedin.com/in/issoufi',
    ]);
  });
});

describe('findMissingCvTexts', () => {
  it.each([
    ['French', FRENCH_CV],
    ['English', ENGLISH_CV],
  ])('finds none in the %s CV', (_language, content) => {
    expect(findMissingCvTexts(content)).toEqual([]);
  });

  it('finds none in a CV with every text', () => {
    expect(findMissingCvTexts(CONTENT)).toEqual([]);
  });

  it.each([
    ['empty', ''],
    ['blank', '   '],
  ])('reports a name that is %s', (_case, name) => {
    expect(findMissingCvTexts({ ...CONTENT, name })).toEqual(['name']);
  });

  it('reports the path of a missing company or text of a role', () => {
    const content = {
      ...CONTENT,
      experiences: {
        ...CONTENT.experiences,
        items: [ACME, { ...ACME, company: '', roles: [ROLE, { ...ROLE, title: ' ', end: '' }] }],
      },
    };

    expect(findMissingCvTexts(content)).toEqual([
      'experiences.items[1].company',
      'experiences.items[1].roles[1].title',
      'experiences.items[1].roles[1].end',
    ]);
  });

  it('reports the lists that the CV cannot do without when they are empty', () => {
    const content = {
      ...CONTENT,
      contacts: [],
      profiles: [],
      profile: { ...CONTENT.profile, paragraphs: [] },
      experiences: { ...CONTENT.experiences, items: [] },
      skills: { ...CONTENT.skills, items: [] },
      education: { ...CONTENT.education, items: [] },
      spokenLanguages: { ...CONTENT.spokenLanguages, items: [] },
    };

    expect(findMissingCvTexts(content)).toEqual([
      'contacts',
      'profiles',
      'profile.paragraphs',
      'experiences.items',
      'skills.items',
      'education.items',
      'spokenLanguages.items',
    ]);
  });

  it('reports the technologies of the header when there are none', () => {
    expect(findMissingCvTexts({ ...CONTENT, stack: [] })).toEqual(['stack']);
  });

  it.each(['', '   '])('reports the technologies of the header when one is %j', blank => {
    const stack = [...CONTENT.stack, blank];

    expect(findMissingCvTexts({ ...CONTENT, stack })).toEqual(['stack']);
  });

  it('reports a missing subject and an empty list of keywords', () => {
    expect(findMissingCvTexts({ ...CONTENT, subject: ' ', keywords: [] })).toEqual([
      'subject',
      'keywords',
    ]);
  });

  it('reports the missing titles of the sections', () => {
    const content = {
      ...CONTENT,
      profile: { ...CONTENT.profile, title: '' },
      experiences: { ...CONTENT.experiences, title: '' },
      skills: { ...CONTENT.skills, title: '' },
      education: { ...CONTENT.education, title: '' },
      spokenLanguages: { ...CONTENT.spokenLanguages, title: ' ' },
    };

    expect(findMissingCvTexts(content)).toEqual([
      'profile.title',
      'experiences.title',
      'skills.title',
      'education.title',
      'spokenLanguages.title',
    ]);
  });

  it('reports a missing separator of the labels and a missing conjunction', () => {
    const content = { ...CONTENT, labelSeparator: '', conjunction: ' ' };

    expect(findMissingCvTexts(content)).toEqual(['labelSeparator', 'conjunction']);
  });
});

describe('findUnwrittenKeywords', () => {
  it('finds none when the CV writes each keyword, whatever its case', () => {
    const keywords = ['react', 'TESTS UNITAIRES', 'Massy (91)', 'IUT de Nice', 'revue de code'];

    expect(findUnwrittenKeywords({ ...CONTENT, keywords })).toEqual([]);
  });

  it('finds a keyword in a text where punctuation or spaces surround it', () => {
    const content = { ...CONTENT, keywords: ['React', 'js', 'Massy'] };

    expect(findUnwrittenKeywords(content)).toEqual([]);
  });

  it('reports the keywords that the CV never writes, in their order', () => {
    const keywords = ['Angular', 'React', 'Kubernetes'];

    expect(findUnwrittenKeywords({ ...CONTENT, keywords })).toEqual(['Angular', 'Kubernetes']);
  });

  it.each([
    ['the start of a word', 'Reac'],
    ['the end of a word', 'eact'],
    ['words of two texts', 'Développeur juin'],
  ])('reports a keyword that the CV writes only as %s', (_case, keyword) => {
    expect(findUnwrittenKeywords({ ...CONTENT, keywords: [keyword] })).toEqual([keyword]);
  });

  it('counts neither the title nor the subject, which the page does not write', () => {
    const content = {
      ...CONTENT,
      title: 'CV Vue',
      subject: 'Angular',
      keywords: ['Vue', 'Angular'],
    };

    expect(findUnwrittenKeywords(content)).toEqual(['Vue', 'Angular']);
  });

  it('finds none in a CV without keyword', () => {
    expect(findUnwrittenKeywords({ ...CONTENT, keywords: [] })).toEqual([]);
  });

  it.each([
    ['French', FRENCH_CV],
    ['English', ENGLISH_CV],
  ])('finds none in the %s CV', (_language, content) => {
    expect(findUnwrittenKeywords(content)).toEqual([]);
  });
});

import { buildCvContent, buildExperiences } from './content.mjs';

/** Translations of a tiny site, by key. */
const TEXTS = {
  'cv.documentName': 'CV',
  'exp.pageTitle': 'Expériences',
  'exp.acme.name': 'Acme',
  'exp.acme.title': 'Développeur',
  'exp.acme.start': 'juin 2021',
  'exp.acme.end': 'Aujourd’hui',
  'exp.acme.intro1': 'Développement de ',
  'exp.acme.introStrong': 'Rocket',
  'exp.acme.b1': 'Premier point',
  'exp.acme.b2': 'Deuxième point',
  'exp.acme.proj1Title': 'Fusée',
  'exp.acme.proj1State': 'En production',
  'exp.acme.proj1Desc': 'Une fusée réutilisable',
  'exp.initech.name': 'Initech',
};

/** Translates a key of {@link TEXTS}, `''` for any other value, as `translateKey` does. */
const translate = key => TEXTS[key] ?? '';

/** A company with one role, its introduction, a bullet point, a project and technologies. */
const ACME = {
  id: 'acme',
  nameKey: 'exp.acme.name',
  roles: [
    {
      titleKey: 'exp.acme.title',
      startKey: 'exp.acme.start',
      endKey: 'exp.acme.end',
      intro: [{ key: 'exp.acme.intro1' }, { key: 'exp.acme.introStrong', isStrong: true }],
      bulletKeys: ['exp.acme.b1'],
      projects: [
        {
          titleKey: 'exp.acme.proj1Title',
          stateKey: 'exp.acme.proj1State',
          description: [{ key: 'exp.acme.proj1Desc' }],
          bulletKeys: ['exp.acme.b2'],
          technologies: ['Vite'],
        },
      ],
      technologies: ['React.js', 'TypeScript'],
    },
  ],
};

/** The bullet point of the role of {@link ACME}. */
const ROLE_BULLET = [{ text: 'Premier point', isStrong: false }];

/**
 * Builds the bullet points of a role of {@link ACME} with the given projects.
 * @param {{ projects: unknown, labelSeparator?: string }} params
 */
const buildProjectBullets = ({ projects, labelSeparator = ' : ' }) => {
  const role = { ...ACME.roles[0], bulletKeys: [], projects };
  const [{ roles }] = buildExperiences({
    translate,
    experiences: [{ ...ACME, roles: [role] }],
    labelSeparator,
  });
  return roles[0].bullets;
};

/** Texts of the home page, from `getHomeTexts`. */
const HOME_TEXTS = {
  location: 'Paris, France',
  name: 'ADAM Issoufi',
  jobTitle: 'Développeur fullstack <accent>senior</accent>',
  stack: ['Node.js', 'TypeScript', 'React'],
  site: 'issoufi.fr',
};

/** Data of the CV, as `scripts/cv/.data/cv.json` stores it. */
const CV_DATA = {
  contact: { email: 'adam@example.com' },
  languages: {
    fr: {
      jobTitle: 'Développeur Front-End Senior',
      subject: 'Développeur front-end senior',
      keywords: ['React', '', '  ', 42, null, 'TypeScript'],
      labelSeparator: ' : ',
      location: 'Paris',
      profileTitle: 'Profil',
      summary: ['Développeur depuis {years} ans.', '', 'Mon site est développé par des agents.'],
      numberWords: { 8: 'huit' },
      conjunction: ' et ',
      skillsTitle: 'Compétences',
      skills: [{ category: 'Qualité', items: ['Tests unitaires', '', 42] }, 'Tests'],
      educationTitle: 'Formation',
      education: [
        {
          degree: 'DUT Informatique',
          period: '2014 – 2016',
          school: 'IUT de Nice',
          description: 'Conception',
        },
        { period: '2013 – 2014' },
        'Master',
      ],
      languagesTitle: 'Langues',
      spokenLanguages: [
        { language: 'Français', level: 'langue maternelle' },
        { level: 'courant' },
        'Anglais',
      ],
    },
  },
};

/** Parameters of a whole French CV. */
const PARAMS = {
  language: 'fr',
  translate,
  homeTexts: HOME_TEXTS,
  cvData: CV_DATA,
  experiences: [ACME],
  siteUrl: 'https://issoufi.fr/',
  linkedInUrl: 'https://www.linkedin.com/in/adam/',
  years: 8,
};

/** Links of the header to the site and LinkedIn that {@link PARAMS} give. */
const PROFILES = [
  { text: 'issoufi.fr', url: 'https://issoufi.fr/', icon: 'site' },
  { text: 'linkedin.com/in/adam', url: 'https://www.linkedin.com/in/adam/', icon: 'linkedin' },
];

describe('buildExperiences', () => {
  it('translates the company and its roles, each project as a bullet point after the others', () => {
    expect(buildExperiences({ translate, experiences: [ACME], labelSeparator: ' : ' })).toEqual([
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
              ROLE_BULLET,
              [
                { text: 'Fusée', isStrong: true },
                { text: ' : ', isStrong: false },
                { text: 'Une fusée réutilisable', isStrong: false },
              ],
            ],
            technologies: ['React.js', 'TypeScript'],
          },
        ],
      },
    ]);
  });

  it('separates the name of a project from its description with a colon by default', () => {
    const [{ roles }] = buildExperiences({ translate, experiences: [ACME] });

    expect(roles[0].bullets[1][1]).toEqual({ text: ': ', isStrong: false });
  });

  it.each([
    [
      'its name alone when it has no description',
      { titleKey: 'exp.acme.proj1Title' },
      [{ text: 'Fusée', isStrong: true }],
    ],
    [
      'its name alone when its description has no translation',
      { titleKey: 'exp.acme.proj1Title', description: [{ key: 'exp.unknown' }] },
      [{ text: 'Fusée', isStrong: true }],
    ],
    [
      'its description alone when it has no name',
      { description: [{ key: 'exp.acme.proj1Desc' }] },
      [{ text: 'Une fusée réutilisable', isStrong: false }],
    ],
    [
      'its description alone when its name has no translation',
      { titleKey: 'exp.unknown', description: [{ key: 'exp.acme.proj1Desc' }] },
      [{ text: 'Une fusée réutilisable', isStrong: false }],
    ],
  ])('writes a project with %s', (_case, project, bullet) => {
    expect(buildProjectBullets({ projects: [project] })).toEqual([bullet]);
  });

  it('writes no bullet point for a project without name nor description', () => {
    const projects = [{ stateKey: 'exp.acme.proj1State', technologies: ['Vite'] }];

    expect(buildProjectBullets({ projects })).toEqual([]);
  });

  it('leaves out the projects that are not objects', () => {
    const projects = [null, 'Fusée', ['exp.acme.proj1Title'], { titleKey: 'exp.acme.proj1Title' }];

    expect(buildProjectBullets({ projects })).toEqual([[{ text: 'Fusée', isStrong: true }]]);
  });

  it.each([undefined, null, 'exp.acme.proj1Title', {}])(
    'writes no project bullet point for the projects %j, which are no list',
    projects => {
      expect(buildProjectBullets({ projects })).toEqual([]);
    },
  );

  it('leaves out the pieces, bullet points and technologies that are empty or not texts', () => {
    const role = {
      intro: [{ key: 'exp.unknown' }, null, { key: 'exp.acme.intro1', isStrong: 'yes' }],
      bulletKeys: ['exp.unknown', 'exp.acme.b1', 42],
      technologies: ['React.js', '', null, '  '],
    };
    const [{ roles }] = buildExperiences({ translate, experiences: [{ ...ACME, roles: [role] }] });

    expect(roles[0].intro).toEqual([{ text: 'Développement de ', isStrong: false }]);
    expect(roles[0].bullets).toEqual([ROLE_BULLET]);
    expect(roles[0].technologies).toEqual(['React.js']);
  });

  it('leaves out a company that the Experiences page shows alone', () => {
    const initech = { ...ACME, nameKey: 'exp.initech.name', cvHidden: true };

    expect(
      buildExperiences({ translate, experiences: [initech, ACME] }).map(({ company }) => company),
    ).toEqual(['Acme']);
  });

  it.each([false, 'true', 1, null])('keeps a company whose cvHidden is %j', cvHidden => {
    const initech = { ...ACME, nameKey: 'exp.initech.name', cvHidden };

    expect(
      buildExperiences({ translate, experiences: [initech, ACME] }).map(({ company }) => company),
    ).toEqual(['Initech', 'Acme']);
  });

  it('gives empty texts to a role without keys', () => {
    const [{ roles }] = buildExperiences({ translate, experiences: [{ roles: [{}] }] });

    expect(roles).toEqual([
      {
        title: '',
        titleLanguage: '',
        start: '',
        end: '',
        intro: [],
        bullets: [],
        technologies: [],
      },
    ]);
  });

  it.each(['en', 'fr', 'pt-BR'])('keeps the language %j of a job title', titleLanguage => {
    const [{ roles }] = buildExperiences({
      translate,
      experiences: [{ roles: [{ titleKey: 'exp.acme.title', titleLanguage }] }],
    });

    expect(roles[0].titleLanguage).toBe(titleLanguage);
  });

  it.each([undefined, null, '', '  ', 'english', 'EN', 'e', 'en_US', 42, ['en'], { en: true }])(
    'gives no language to a job title whose language is %j, which is no language code',
    titleLanguage => {
      const [{ roles }] = buildExperiences({
        translate,
        experiences: [{ roles: [{ titleKey: 'exp.acme.title', titleLanguage }] }],
      });

      expect(roles[0].titleLanguage).toBe('');
    },
  );

  it.each([undefined, null, 'Acme', 42, {}])('lists no company for %j', experiences => {
    expect(buildExperiences({ translate, experiences })).toEqual([]);
  });

  it('leaves out the entries that are not objects', () => {
    expect(buildExperiences({ translate, experiences: [null, 'Acme', [ACME], ACME] })).toHaveLength(
      1,
    );
  });
});

describe('buildCvContent', () => {
  it('names the document after the CV, its author and the job title', () => {
    expect(buildCvContent(PARAMS).title).toBe('CV - ADAM Issoufi - Développeur Front-End Senior');
  });

  it.each([undefined, null, 42, '', '  '])(
    'leaves the job title %j out of the name of the document',
    jobTitle => {
      const cvData = { ...CV_DATA, languages: { fr: { ...CV_DATA.languages.fr, jobTitle } } };

      expect(buildCvContent({ ...PARAMS, cvData }).title).toBe('CV - ADAM Issoufi');
    },
  );

  it.each([undefined, null, 42])('gives no job title for %j', jobTitle => {
    const cvData = { ...CV_DATA, languages: { fr: { ...CV_DATA.languages.fr, jobTitle } } };

    expect(buildCvContent({ ...PARAMS, cvData }).jobTitle).toBe('');
  });

  it('gives the subject and the filled keywords of the data of the CV', () => {
    const content = buildCvContent(PARAMS);

    expect(content.subject).toBe('Développeur front-end senior');
    expect(content.keywords).toEqual(['React', 'TypeScript']);
  });

  it.each([
    ['missing', { subject: undefined, keywords: undefined }],
    ['null', { subject: null, keywords: null }],
    ['of the wrong type', { subject: 42, keywords: 'React, TypeScript' }],
    ['empty', { subject: '', keywords: [] }],
  ])('gives no subject nor keyword when they are %s', (_case, texts) => {
    const cvData = { ...CV_DATA, languages: { fr: { ...CV_DATA.languages.fr, ...texts } } };

    const content = buildCvContent({ ...PARAMS, cvData });

    expect(content.subject).toBe('');
    expect(content.keywords).toEqual([]);
  });

  it('writes the name and the technologies of the home page in the header', () => {
    const content = buildCvContent(PARAMS);

    expect(content).toMatchObject({
      language: 'fr',
      name: 'ADAM Issoufi',
      stack: ['Node.js', 'TypeScript', 'React'],
    });
  });

  it('writes the technologies of the home page as they are, in their order', () => {
    const homeTexts = { ...HOME_TEXTS, stack: ['React', 'Node.js'] };

    expect(buildCvContent({ ...PARAMS, homeTexts }).stack).toEqual(['React', 'Node.js']);
  });

  it('writes the job title of the data of the CV, not the one of the home page', () => {
    expect(buildCvContent(PARAMS).jobTitle).toBe('Développeur Front-End Senior');
  });

  it('leaves out the subtitle of the home page, which lists the kinds of projects', () => {
    expect(buildCvContent(PARAMS)).not.toHaveProperty('subtitle');
  });

  it('lists the contact details with their icons, the email address as a link', () => {
    expect(buildCvContent(PARAMS).contacts).toEqual([
      { text: 'adam@example.com', url: 'mailto:adam@example.com', icon: 'email' },
      { text: 'Paris', url: '', icon: 'location' },
    ]);
  });

  it('lists the links to the site and LinkedIn with their icons', () => {
    expect(buildCvContent(PARAMS).profiles).toEqual(PROFILES);
  });

  it('keeps the icon of each contact detail when the one before it is left out', () => {
    const cvData = { ...CV_DATA, contact: { ...CV_DATA.contact, email: '' } };

    expect(buildCvContent({ ...PARAMS, cvData }).contacts.map(({ icon }) => icon)).toEqual([
      'location',
    ]);
  });

  it('leaves out a phone number that the data holds, which the public CVs never give', () => {
    const cvData = {
      contact: { ...CV_DATA.contact, phoneUrl: 'tel:+33600000000' },
      languages: { fr: { ...CV_DATA.languages.fr, phone: '06 00 00 00 00' } },
    };

    expect(buildCvContent({ ...PARAMS, cvData })).toEqual(buildCvContent(PARAMS));
  });

  it('titles the sections with the texts of the site and of the data of the CV', () => {
    const content = buildCvContent(PARAMS);

    expect(content.profile.title).toBe('Profil');
    expect(content.experiences.title).toBe('Expériences');
    expect(content.skills.title).toBe('Compétences');
    expect(content.education.title).toBe('Formation');
    expect(content.spokenLanguages.title).toBe('Langues');
  });

  it('writes the profile, the years in words, from the data of the CV', () => {
    expect(buildCvContent(PARAMS).profile).toEqual({
      title: 'Profil',
      paragraphs: ['Développeur depuis huit ans.', 'Mon site est développé par des agents.'],
    });
  });

  it('writes the years of experience in digits when the data has no word for them', () => {
    const [paragraph] = buildCvContent({ ...PARAMS, years: 21 }).profile.paragraphs;

    expect(paragraph).toBe('Développeur depuis 21 ans.');
  });

  it('gives the separator of the labels and the conjunction of the data of the CV', () => {
    const content = buildCvContent(PARAMS);

    expect(content.labelSeparator).toBe(' : ');
    expect(content.conjunction).toBe(' et ');
  });

  it('separates the name of a project from its description with the separator of the labels', () => {
    const cvData = {
      ...CV_DATA,
      languages: { fr: { ...CV_DATA.languages.fr, labelSeparator: ': ' } },
    };
    const [{ roles }] = buildCvContent({ ...PARAMS, cvData }).experiences.items;

    expect(roles[0].bullets[1][1]).toEqual({ text: ': ', isStrong: false });
  });

  it('leaves out the projects of the Projects page, older than the experiences', () => {
    expect(buildCvContent(PARAMS)).not.toHaveProperty('projects');
  });

  it('keeps the skills, the degrees and the languages that are filled', () => {
    const content = buildCvContent(PARAMS);

    expect(content.skills.items).toEqual([{ category: 'Qualité', items: ['Tests unitaires'] }]);
    expect(content.education.items).toEqual([
      { degree: 'DUT Informatique', period: '2014 – 2016', school: 'IUT de Nice' },
    ]);
    expect(content.spokenLanguages.items).toEqual([
      { language: 'Français', level: 'langue maternelle' },
    ]);
  });

  it.each([undefined, null, {}, { languages: { en: {} } }, { contact: 'adam@example.com' }])(
    'gives empty texts, but the links of the site and LinkedIn, for the data %j',
    cvData => {
      const content = buildCvContent({ ...PARAMS, cvData });

      expect(content.contacts).toEqual([]);
      expect(content.profiles).toEqual(PROFILES);
      expect(content.labelSeparator).toBe('');
      expect(content.conjunction).toBe('');
      expect(content.profile).toEqual({ title: '', paragraphs: [] });
      expect(content.skills).toEqual({ title: '', items: [] });
      expect(content.education).toEqual({ title: '', items: [] });
      expect(content.spokenLanguages).toEqual({ title: '', items: [] });
    },
  );

  it.each([undefined, '', 'issoufi.fr', 'javascript:alert(1)'])(
    'writes the domain of the site without a link when its URL is %j',
    siteUrl => {
      expect(buildCvContent({ ...PARAMS, siteUrl }).profiles[0]).toEqual({
        text: 'issoufi.fr',
        url: '',
        icon: 'site',
      });
    },
  );

  it.each([undefined, null, 42, '', 'linkedin.com/in/adam', 'javascript:alert(1)'])(
    'leaves out the LinkedIn profile when its URL is %j',
    linkedInUrl => {
      const texts = buildCvContent({ ...PARAMS, linkedInUrl }).profiles.map(({ text }) => text);

      expect(texts).toEqual(['issoufi.fr']);
    },
  );

  it('writes the email address without a link when it is not one', () => {
    const cvData = { ...CV_DATA, contact: { email: 'adam at example' } };

    expect(buildCvContent({ ...PARAMS, cvData }).contacts[0]).toEqual({
      text: 'adam at example',
      url: '',
      icon: 'email',
    });
  });

  it('names the document after its author and the job title when the CV has no name', () => {
    const content = buildCvContent({
      ...PARAMS,
      translate: key => (key === 'cv.documentName' ? '' : translate(key)),
    });

    expect(content.title).toBe('ADAM Issoufi - Développeur Front-End Senior');
  });
});

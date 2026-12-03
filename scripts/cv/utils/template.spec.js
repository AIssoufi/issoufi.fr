import { theme } from '../../../src/theme/theme.ts';
import { DETAILS_SEPARATOR } from '../constants.mjs';
import { CV_SOURCES } from '../testUtils.js';
import { buildCvContents } from './languages.mjs';
import { renderCvStyles } from './styles.mjs';
import { renderCvHtml } from './template.mjs';

const [FRENCH_CV, ENGLISH_CV] = await buildCvContents(CV_SOURCES);

const styles = renderCvStyles(theme);

/** Renders a CV and parses it, to query it as a browser would. */
const renderDocument = content =>
  new DOMParser().parseFromString(
    renderCvHtml({ content, styles, fontFaces: '@font-face {}' }),
    'text/html',
  );

/** Texts of the elements that match a selector, in order. */
const getTexts = ({ document, selector }) =>
  [...document.querySelectorAll(selector)].map(({ textContent }) => textContent);

describe('renderCvHtml', () => {
  it('writes the language, the title and the author of the document', () => {
    const document = renderDocument(ENGLISH_CV);

    expect(document.documentElement.lang).toBe('en');
    expect(document.title).toBe('CV - ADAM Issoufi - Senior Fullstack Developer');
    expect(document.querySelector('meta[name="author"]').content).toBe('ADAM Issoufi');
  });

  it('loads the fonts before its own styles', () => {
    const document = renderDocument(FRENCH_CV);

    expect(getTexts({ document, selector: 'style' })).toEqual(['@font-face {}', styles]);
  });

  it('writes the name as the only level 1 heading, then a level 2 heading per section', () => {
    const document = renderDocument(FRENCH_CV);

    expect(getTexts({ document, selector: 'h1' })).toEqual(['ADAM Issoufi']);
    expect(getTexts({ document, selector: 'h2' })).toEqual([
      'Profil',
      'Expériences',
      'Compétences',
      'Formation',
      'Langues',
    ]);
  });

  it('writes each paragraph of the profile, in order', () => {
    const content = {
      ...FRENCH_CV,
      profile: { title: 'Profil', paragraphs: ['Développeur front-end.', 'Mon site.'] },
    };
    const [profile] = renderDocument(content).querySelectorAll('.section');

    expect(getTexts({ document: profile, selector: 'p.text' })).toEqual([
      'Développeur front-end.',
      'Mon site.',
    ]);
  });

  it('writes the four paragraphs of the real French profile, the years in words', async () => {
    const [french] = await buildCvContents({ ...CV_SOURCES, years: 8 });
    const [profile] = renderDocument(french).querySelectorAll('.section');
    const paragraphs = getTexts({ document: profile, selector: 'p.text' });

    expect(paragraphs).toHaveLength(4);
    expect(paragraphs[0]).toContain('avec huit ans d’expérience.');
  });

  it('writes each category of skills on its line, in bold, its skills after it as a sentence', () => {
    const content = {
      ...FRENCH_CV,
      conjunction: ' et ',
      skills: {
        title: 'Compétences',
        items: [
          { category: 'Front-end', items: ['React.js', 'TypeScript', 'Redux'] },
          { category: 'Qualité', items: ['Tests unitaires'] },
        ],
      },
    };
    const document = renderDocument(content);

    expect(getTexts({ document, selector: '.skills strong' })).toEqual(['Front-end', 'Qualité']);
    expect(getTexts({ document, selector: '.skills span' })).toEqual([
      'React.js, TypeScript et Redux',
      'Tests unitaires',
    ]);
  });

  it('writes the skills of the real English CV with its own conjunction', () => {
    const document = renderDocument(ENGLISH_CV);

    expect(document.querySelector('.skills span').textContent).toMatch(
      /^Node\.js with TypeScript, .+ and Keycloak \(OAuth 2, OIDC\)$/,
    );
  });

  it('writes the job title, then the technologies of the home page as a sentence', () => {
    const document = renderDocument(FRENCH_CV);

    expect(FRENCH_CV.stack).toEqual(['Node.js', 'TypeScript', 'React']);
    expect(document.querySelector('.job-title').textContent).toBe(
      `${FRENCH_CV.jobTitle}${DETAILS_SEPARATOR}Node.js, TypeScript et React`,
    );
    expect(getTexts({ document, selector: '.job-title .stack-item' })).toEqual(FRENCH_CV.stack);
  });

  it('writes the job title on the line of the name', () => {
    const document = renderDocument(FRENCH_CV);

    expect(document.querySelector('.header-title > .name + .job-title')).not.toBeNull();
  });

  it('writes the technologies alone when the job title is empty', () => {
    const document = renderDocument({ ...ENGLISH_CV, jobTitle: '' });

    expect(document.querySelector('.job-title').textContent).toBe('Node.js, TypeScript and React');
  });

  it.each(['', '   '])('skips a technology that is %j, without a separator', blank => {
    const document = renderDocument({ ...FRENCH_CV, stack: ['Node.js', blank, 'React'] });

    expect(document.querySelector('.job-title').textContent).toBe(
      `${FRENCH_CV.jobTitle}${DETAILS_SEPARATOR}Node.js et React`,
    );
  });

  it('escapes the technologies', () => {
    const document = renderDocument({ ...FRENCH_CV, stack: ['<b>React</b>'] });

    expect(document.querySelector('.job-title b')).toBeNull();
    expect(document.querySelector('.job-title').textContent).toContain('<b>React</b>');
  });

  it('links the contact details that have a URL, and only them, then the profiles on one line', () => {
    const document = renderDocument(FRENCH_CV);
    const lists = document.querySelectorAll('.contacts');
    const items = [...lists[0].querySelectorAll('li')].map(item => ({
      text: item.textContent,
      url: item.querySelector('a')?.getAttribute('href') ?? '',
    }));

    const toItem = ({ text, url }) => ({ text, url });

    expect(lists).toHaveLength(1);
    expect(items).toEqual([...FRENCH_CV.contacts, ...FRENCH_CV.profiles].map(toItem));
  });

  it('writes the profiles alone on the line of the contact details when there are none', () => {
    const document = renderDocument({ ...FRENCH_CV, contacts: [] });

    expect(getTexts({ document, selector: '.contacts li' })).toEqual(
      FRENCH_CV.profiles.map(({ text }) => text),
    );
  });

  it('writes the icon of each contact detail before its text, hidden from screen readers', () => {
    const icons = {
      email: '<svg class="icon" aria-hidden="true"><path d="M1 1"/></svg>',
      location: '<svg class="icon" aria-hidden="true"><circle r="1"/></svg>',
    };
    const content = {
      ...FRENCH_CV,
      contacts: [
        { text: 'adam@example.com', url: 'mailto:adam@example.com', icon: 'email' },
        { text: 'Paris', url: '', icon: 'location' },
      ],
      profiles: [],
    };
    const html = renderCvHtml({ content, styles, fontFaces: '', icons });

    expect(html).toContain(
      `<ul class="contacts"><li>${icons.email}<a href="mailto:adam@example.com">adam@example.com</a></li><li>${icons.location}Paris</li></ul>`,
    );
  });

  it('writes a contact detail without icon when the icons lack its own', () => {
    const document = renderDocument(FRENCH_CV);

    expect(document.querySelectorAll('.contacts li')).toHaveLength(5);
    expect(document.querySelector('.contacts svg')).toBeNull();
  });

  it('writes each role after the name of its company, its period beside them', () => {
    const document = renderDocument(FRENCH_CV);
    const [sewan] = FRENCH_CV.experiences.items;

    expect(getTexts({ document, selector: '.company-name' })).toEqual([
      'Sewan Groupe',
      'Wibilong',
      'Supralog',
    ]);
    expect(getTexts({ document, selector: '.role-title' })[0]).toBe(
      `Sewan Groupe${DETAILS_SEPARATOR}${sewan.roles[0].title}`,
    );
    expect(getTexts({ document, selector: '.role-header .period' })[0]).toBe(
      'juin 2021 – Aujourd’hui',
    );
    expect(document.querySelectorAll('.role')).toHaveLength(3);
  });

  it('writes the name of the company before each of its roles', () => {
    const [company] = FRENCH_CV.experiences.items;
    const [role] = company.roles;
    const document = renderDocument({
      ...FRENCH_CV,
      experiences: {
        ...FRENCH_CV.experiences,
        items: [{ ...company, roles: [role, { ...role, title: 'Stagiaire' }] }],
      },
    });

    expect(getTexts({ document, selector: '.role-title' })).toEqual([
      `Sewan Groupe${DETAILS_SEPARATOR}${role.title}`,
      `Sewan Groupe${DETAILS_SEPARATOR}Stagiaire`,
    ]);
  });

  it('writes the strong pieces of a paragraph in bold', () => {
    const document = renderDocument(FRENCH_CV);

    expect(getTexts({ document, selector: '.role .text strong' })).toContain('Sophia GO');
  });

  it('writes each project as a bullet point, its name in bold before its description', () => {
    const document = renderDocument(FRENCH_CV);
    const supralog = document.querySelectorAll('.role')[2];
    const bullets = getTexts({ document: supralog, selector: '.bullets li' });

    expect(getTexts({ document: supralog, selector: '.bullets strong' })).toEqual([
      'Fédération française de badminton',
      'Eurovent Certita Certification',
    ]);
    expect(bullets[1]).toMatch(
      new RegExp(`^Eurovent Certita Certification${FRENCH_CV.labelSeparator}Dans une équipe`),
    );
  });

  it('writes the technologies of a role on one line, under its bullet points', () => {
    const document = renderDocument(FRENCH_CV);
    const wibilong = document.querySelectorAll('.role')[1];

    expect(wibilong.querySelector('.bullets + .technologies').textContent).toBe(
      FRENCH_CV.experiences.items[1].roles[0].technologies.join(DETAILS_SEPARATOR),
    );
  });

  it('gives a job title that every language writes in English its language, and no other', () => {
    const [company] = FRENCH_CV.experiences.items;
    const [role] = company.roles;
    const englishRole = { ...role, title: 'Full-stack Engineer', titleLanguage: 'en' };
    const document = renderDocument({
      ...FRENCH_CV,
      experiences: {
        ...FRENCH_CV.experiences,
        items: [{ ...company, roles: [englishRole, role] }],
      },
    });
    const titles = [...document.querySelectorAll('.role-title')];
    const languages = titles.map(title => title.querySelector('[lang]')?.lang ?? '');

    expect(languages).toEqual(['en', '']);
    expect(titles[0].querySelector('[lang]').textContent).toBe('Full-stack Engineer');
    expect(titles[0].querySelector('.company-name').hasAttribute('lang')).toBe(false);
  });

  it.each([
    ['French', FRENCH_CV],
    ['English', ENGLISH_CV],
  ])('writes the job titles of the %s CV in its own language', (_language, content) => {
    const document = renderDocument(content);

    expect(document.querySelectorAll('.role-title')).toHaveLength(3);
    expect(document.querySelectorAll('.role-title [lang]')).toHaveLength(0);
  });

  it('writes the education, then the spoken languages beside it', () => {
    const document = renderDocument(FRENCH_CV);

    expect(getTexts({ document, selector: '.bottom-row > .section > h2' })).toEqual([
      'Formation',
      'Langues',
    ]);
  });

  it('writes each spoken language with its level, the level left out when it is empty', () => {
    const content = {
      ...FRENCH_CV,
      spokenLanguages: {
        title: 'Langues',
        items: [
          { language: 'Français', level: 'langue maternelle' },
          { language: 'Anglais', level: '' },
        ],
      },
    };
    const document = renderDocument(content);

    expect(getTexts({ document, selector: '.spoken-languages li' })).toEqual([
      `Français${FRENCH_CV.labelSeparator}langue maternelle`,
      'Anglais',
    ]);
  });

  it('writes each degree with its years and its school', () => {
    const document = renderDocument(FRENCH_CV);

    expect(getTexts({ document, selector: '.degree' })).toEqual([
      'Master 2 en Méthodes Informatiques Appliquées à la Gestion des Entreprises (MIAGE), ' +
        'parcours Big Data et intégration de systèmes (MBDS)',
      'DUT Informatique',
    ]);
    expect(getTexts({ document, selector: '.degree-entry .details' })[0]).toBe(
      '2016 – 2019\u00a0· Université Côte d’Azur (Nice)',
    );
  });

  it('escapes every text, so that the data can never break the markup', () => {
    const content = {
      ...FRENCH_CV,
      name: '<script>alert(1)</script>',
      contacts: [{ text: 'R&D', url: 'https://example.com/?a="b"' }],
      labelSeparator: ' <: ',
      conjunction: ' & ',
      skills: { title: 'Compétences', items: [{ category: 'R&D', items: ['<b>', 'C&C'] }] },
      spokenLanguages: { title: 'Langues', items: [{ language: '<i>', level: 'A&B' }] },
    };
    const html = renderCvHtml({ content, styles, fontFaces: '' });

    expect(html).not.toContain('<script>');
    expect(html).toContain('&lt;script&gt;alert(1)&lt;/script&gt;');
    expect(html).toContain('<a href="https://example.com/?a=&quot;b&quot;">R&amp;D</a>');
    expect(html).toContain('<li><strong>R&amp;D</strong><span>&lt;b&gt; &amp; C&amp;C</span></li>');
    expect(html).toContain('<li>&lt;i&gt; &lt;: A&amp;B</li>');
  });

  it('leaves out the empty parts: a role without introduction, period or technologies', () => {
    const role = {
      title: 'Développeur',
      titleLanguage: '',
      start: '',
      end: '',
      intro: [],
      bullets: [],
      technologies: [],
    };
    const content = {
      ...FRENCH_CV,
      stack: [],
      experiences: { title: 'Expériences', items: [{ company: 'Acme', roles: [role] }] },
    };
    const document = renderDocument(content);

    expect(document.querySelector('.job-title').textContent).toBe(FRENCH_CV.jobTitle);
    expect(document.querySelector('.company-name').textContent).toBe('Acme');
    expect(document.querySelector('.role-title [lang]')).toBeNull();
    expect(document.querySelector('.role').querySelectorAll('p, ul')).toHaveLength(0);
  });

  it('writes the title of a role alone when its company has no name', () => {
    const role = { ...FRENCH_CV.experiences.items[0].roles[0], title: 'Développeur' };
    const document = renderDocument({
      ...FRENCH_CV,
      experiences: { title: 'Expériences', items: [{ company: '', roles: [role] }] },
    });

    expect(document.querySelector('.company-name')).toBeNull();
    expect(document.querySelector('.role-title').textContent).toBe('Développeur');
  });

  it('writes the name of the company alone, without a separator, when the role has no title', () => {
    const role = { ...FRENCH_CV.experiences.items[0].roles[0], title: '', titleLanguage: 'en' };
    const document = renderDocument({
      ...FRENCH_CV,
      experiences: { title: 'Expériences', items: [{ company: 'Acme', roles: [role] }] },
    });

    expect(document.querySelector('.role-title').textContent).toBe('Acme');
    expect(document.querySelector('.role-title [lang]')).toBeNull();
  });

  it('writes nothing for a company without role', () => {
    const document = renderDocument({
      ...FRENCH_CV,
      experiences: { title: 'Expériences', items: [{ company: 'Acme', roles: [] }] },
    });

    expect(document.querySelector('.company').textContent).toBe('');
  });
});

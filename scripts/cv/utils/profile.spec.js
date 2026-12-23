import {
  buildProfile,
  buildSkillGroups,
  buildSpokenLanguages,
  joinAsSentence,
} from './profile.mjs';

const NUMBER_WORDS = { 8: 'eight', 9: 'nine' };

describe('buildProfile', () => {
  it('reads the title and the paragraphs, the years written in words', () => {
    const texts = {
      profileTitle: 'Summary',
      summary: ['Developer with {years} years of experience.', 'I lead the core team.'],
      numberWords: NUMBER_WORDS,
    };

    expect(buildProfile({ texts, years: 8 })).toEqual({
      title: 'Summary',
      paragraphs: ['Developer with eight years of experience.', 'I lead the core team.'],
    });
  });

  it('writes the years in every place of a paragraph that asks for them', () => {
    const texts = { summary: ['{years} years, {years} projects.'], numberWords: NUMBER_WORDS };

    expect(buildProfile({ texts, years: 9 }).paragraphs).toEqual(['nine years, nine projects.']);
  });

  it.each([
    ['without a word for the number', NUMBER_WORDS, 21],
    ['with a blank word', { 21: '  ' }, 21],
    ['with a word that is not a text', { 21: 21 }, 21],
    ['without words', undefined, 21],
    ['with words that are not an object', ['eight'], 21],
  ])('writes the years in digits %s', (_case, numberWords, years) => {
    const texts = { summary: ['{years} years.'], numberWords };

    expect(buildProfile({ texts, years }).paragraphs).toEqual(['21 years.']);
  });

  it('writes the sentence on the jobs that interest the author where a paragraph asks for it', () => {
    const texts = { summary: ['Developer.', '{interest}', 'Skills.'] };

    expect(buildProfile({ texts, years: 8, interest: 'I like $& jobs.' }).paragraphs).toEqual([
      'Developer.',
      'I like $& jobs.',
      'Skills.',
    ]);
  });

  it.each(['', '  ', undefined, null, 42])(
    'leaves out the paragraph of the sentence when it is %j',
    interest => {
      const texts = { summary: ['Developer.', '{interest}'] };

      expect(buildProfile({ texts, years: 8, interest }).paragraphs).toEqual(['Developer.']);
    },
  );

  it('leaves out the paragraphs that are blank or not texts', () => {
    const texts = { summary: ['First.', '', '  ', 42, null, 'Second.'] };

    expect(buildProfile({ texts, years: 8 }).paragraphs).toEqual(['First.', 'Second.']);
  });

  it.each([{}, { profileTitle: 42, summary: 'Developer.' }, { summary: null }])(
    'gives an empty title and no paragraph for %j',
    texts => {
      expect(buildProfile({ texts, years: 8 })).toEqual({ title: '', paragraphs: [] });
    },
  );
});

describe('joinAsSentence', () => {
  it.each([
    [[], ''],
    [['Node.js'], 'Node.js'],
    [['Node.js', 'React'], 'Node.js and React'],
    [['Node.js', 'TypeScript', 'React'], 'Node.js, TypeScript and React'],
  ])('joins %j as a sentence', (items, sentence) => {
    expect(joinAsSentence({ items, conjunction: ' and ' })).toBe(sentence);
  });

  it('leaves out the items that are blank or not texts', () => {
    const items = ['Node.js', '', ' ', 42, null, 'React'];

    expect(joinAsSentence({ items, conjunction: ' et ' })).toBe('Node.js et React');
  });

  it.each([undefined, null, 'Node.js', { 0: 'Node.js' }])('gives an empty text for %j', items => {
    expect(joinAsSentence({ items, conjunction: ' and ' })).toBe('');
  });
});

describe('buildSpokenLanguages', () => {
  it('reads each language with its level, in order', () => {
    const spokenLanguages = [
      { language: 'French', level: 'native' },
      { language: 'English', level: 'intermediate' },
    ];

    expect(buildSpokenLanguages(spokenLanguages)).toEqual(spokenLanguages);
  });

  it('keeps a language without level, with an empty level', () => {
    const spokenLanguages = [{ language: 'French' }, { language: 'English', level: 42 }];

    expect(buildSpokenLanguages(spokenLanguages)).toEqual([
      { language: 'French', level: '' },
      { language: 'English', level: '' },
    ]);
  });

  it.each([
    ['without name', { level: 'native' }],
    ['with a blank name', { language: '  ', level: 'native' }],
    ['with a name that is not a text', { language: 42, level: 'native' }],
    ['that is not an object', 'French'],
    ['that is null', null],
  ])('leaves out a language %s', (_case, entry) => {
    const spokenLanguages = [entry, { language: 'English', level: 'intermediate' }];

    expect(buildSpokenLanguages(spokenLanguages)).toEqual([
      { language: 'English', level: 'intermediate' },
    ]);
  });

  it.each([undefined, null, 42, 'French', { language: 'French' }])(
    'gives no language for %j',
    spokenLanguages => {
      expect(buildSpokenLanguages(spokenLanguages)).toEqual([]);
    },
  );
});

describe('buildSkillGroups', () => {
  it('keeps each category with its filled skills, in order', () => {
    const skills = [
      { category: 'Frontend', items: ['React.js', '', '  ', 42, 'TypeScript'] },
      { category: 'Backend', items: ['Node.js'] },
    ];

    expect(buildSkillGroups(skills)).toEqual([
      { category: 'Frontend', items: ['React.js', 'TypeScript'] },
      { category: 'Backend', items: ['Node.js'] },
    ]);
  });

  it.each([
    ['without category', { items: ['React.js'] }],
    ['with a blank category', { category: ' ', items: ['React.js'] }],
    ['with a category that is not a text', { category: 42, items: ['React.js'] }],
    ['without skills', { category: 'Frontend' }],
    ['with an empty list of skills', { category: 'Frontend', items: [] }],
    ['with blank skills only', { category: 'Frontend', items: ['', ' '] }],
    ['with skills that are not a list', { category: 'Frontend', items: 'React.js' }],
  ])('leaves out a group %s', (_case, group) => {
    const skills = [group, { category: 'Backend', items: ['Node.js'] }];

    expect(buildSkillGroups(skills)).toEqual([{ category: 'Backend', items: ['Node.js'] }]);
  });

  it.each([undefined, null, 42, 'React.js', { category: 'Frontend', items: ['React.js'] }])(
    'gives no group for %j',
    skills => {
      expect(buildSkillGroups(skills)).toEqual([]);
    },
  );

  it('leaves out the entries that are not objects', () => {
    const skills = ['React.js', null, ['Node.js'], { category: 'Backend', items: ['Node.js'] }];

    expect(buildSkillGroups(skills)).toEqual([{ category: 'Backend', items: ['Node.js'] }]);
  });
});

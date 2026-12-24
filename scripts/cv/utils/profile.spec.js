import {
  buildProfile,
  buildSkillGroups,
  buildSpokenLanguages,
  joinAsSentence,
} from './profile.mjs';

describe('buildProfile', () => {
  it('reads the title and the paragraphs, in order', () => {
    const texts = { profileTitle: 'Summary', summary: ['I lead the core team.', 'My skills.'] };

    expect(buildProfile(texts)).toEqual({
      title: 'Summary',
      paragraphs: ['I lead the core team.', 'My skills.'],
    });
  });

  it('leaves out the paragraphs that are blank or not texts', () => {
    const texts = { summary: ['First.', '', '  ', 42, null, 'Second.'] };

    expect(buildProfile(texts).paragraphs).toEqual(['First.', 'Second.']);
  });

  it.each([{}, { profileTitle: 42, summary: 'Developer.' }, { summary: null }])(
    'gives an empty title and no paragraph for %j',
    texts => {
      expect(buildProfile(texts)).toEqual({ title: '', paragraphs: [] });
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

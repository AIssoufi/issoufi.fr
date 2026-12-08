import projectsData from './.data/projects.json';
import { countProjects, matchesProjectFilter } from './utils.ts';

const WITH_BOTH = {
  id: 1,
  designSystemUrl: 'https://storybook.issoufi.fr/',
  apiUrl: 'https://api.fanal.issoufi.fr/docs',
};
const WITH_API = { id: 3, apiUrl: 'https://connect-four.issoufi.fr/api/v1/' };
const WITH_NONE = { id: 2, url: 'https://chess.issoufi.fr/' };

describe('matchesProjectFilter', () => {
  it.each([
    ['all', WITH_NONE, true],
    ['designSystem', WITH_BOTH, true],
    ['designSystem', WITH_API, false],
    ['api', WITH_BOTH, true],
    ['api', WITH_API, true],
    ['api', WITH_NONE, false],
  ])('tells whether %s shows the project %o', (filter, project, isMatching) => {
    expect(matchesProjectFilter({ project, filter })).toBe(isMatching);
  });

  it('shows every project by default', () => {
    expect(matchesProjectFilter({ project: WITH_NONE })).toBe(true);
  });

  it.each([
    ['an empty string', ''],
    ['blanks', '  '],
    ['a number', 1],
    ['null', null],
  ])('reads an address that is %s as none', (_, address) => {
    const project = { id: 4, designSystemUrl: address, apiUrl: address };

    expect(matchesProjectFilter({ project, filter: 'designSystem' })).toBe(false);
    expect(matchesProjectFilter({ project, filter: 'api' })).toBe(false);
  });

  it.each([
    ['unknown', 'mobile'],
    ['in capitals', 'API'],
    ['not a string', 3],
    ['null', null],
  ])('hides nothing for a filter that is %s', (_, filter) => {
    expect(matchesProjectFilter({ project: WITH_NONE, filter })).toBe(true);
  });

  it.each([
    ['nothing', undefined],
    ['null', null],
    ['a string', 'fanal'],
    ['a list', [WITH_BOTH]],
  ])('never shows %s, which is not a project', (_, project) => {
    expect(matchesProjectFilter({ project, filter: 'all' })).toBe(false);
  });

  it('does not crash without params', () => {
    expect(matchesProjectFilter()).toBe(false);
  });
});

describe('countProjects', () => {
  const projects = [WITH_BOTH, WITH_API, WITH_NONE];

  it.each([
    ['all', 3],
    ['designSystem', 1],
    ['api', 2],
  ])('counts the projects that %s shows', (filter, count) => {
    expect(countProjects({ projects, filter })).toBe(count);
  });

  it('counts every project by default', () => {
    expect(countProjects({ projects })).toBe(3);
  });

  it('skips the items that are not projects', () => {
    expect(countProjects({ projects: [WITH_API, null, 'fanal'], filter: 'all' })).toBe(1);
  });

  it.each([
    ['an empty list', []],
    ['nothing', undefined],
    ['an object', { 0: WITH_BOTH }],
    ['a string', 'projects'],
  ])('counts no project in %s', (_, value) => {
    expect(countProjects({ projects: value, filter: 'all' })).toBe(0);
  });

  it('does not crash without params', () => {
    expect(countProjects()).toBe(0);
  });

  it('gives the numbers of the brief to the projects of the site: 5, 1 and 2', () => {
    const counts = ['all', 'designSystem', 'api'].map(filter =>
      countProjects({ projects: projectsData.projects, filter }),
    );

    expect(counts).toEqual([5, 1, 2]);
  });
});

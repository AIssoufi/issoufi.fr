import { describeMergeBlock } from './merge-block.mjs';

describe('describeMergeBlock', () => {
  it('names the state and the required checks that did not pass', () => {
    expect(
      describeMergeBlock({ mergeableState: 'blocked', unpassedChecks: ['format (missing)'] }),
    ).toBe(
      'is blocked by a rule of the base branch (blocked): the required checks format (missing) did not pass',
    );
  });

  it.each([
    ['blocked', 'is blocked by a rule of the base branch (blocked)'],
    ['behind', 'is behind its base branch, which a rule requires to be up to date (behind)'],
    ['dirty', 'conflicts with its base branch (dirty)'],
    ['draft', 'is a draft (draft)'],
    ['unknown', 'has not been checked by GitHub yet (unknown)'],
    ['odd', 'cannot merge (odd)'],
    [undefined, 'could not be read'],
    ['', 'could not be read'],
  ])('says why a %o pull request cannot merge', (mergeableState, reason) => {
    expect(describeMergeBlock({ mergeableState, unpassedChecks: [] })).toBe(reason);
    expect(describeMergeBlock({ mergeableState })).toBe(reason);
  });
});

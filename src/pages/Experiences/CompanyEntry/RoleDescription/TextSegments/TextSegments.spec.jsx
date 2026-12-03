import { act, render } from '@testing-library/react';

import i18n from '../../../../../i18n/index.ts';
import TextSegments from './TextSegments.tsx';

/** Renders the segments in a paragraph, to read the text and the markup they write. */
const renderSegments = segments => render(<TextSegments segments={segments} />).container;

describe('TextSegments', () => {
  afterEach(async () => {
    await act(() => i18n.changeLanguage('fr'));
  });

  it('renders nothing without any props', () => {
    expect(renderSegments().innerHTML).toBe('');
  });

  it('renders nothing for an empty list', () => {
    expect(renderSegments([]).innerHTML).toBe('');
  });

  it('writes the pieces one after the other, without a wrapping element', () => {
    const container = renderSegments([
      { key: 'exp.sewan.intro1' },
      { key: 'exp.sewan.introStrong', isStrong: true },
      { key: 'exp.sewan.intro2' },
    ]);

    // toHaveTextContent would turn the no-break spaces of the French texts into spaces
    expect(container.textContent).toBe(
      `${i18n.t('exp.sewan.intro1')}${i18n.t('exp.sewan.introStrong')}${i18n.t('exp.sewan.intro2')}`,
    );
    expect(container.children).toHaveLength(1);
  });

  it('writes the strong pieces in bold, and only them', () => {
    const container = renderSegments([
      { key: 'exp.sewan.intro1' },
      { key: 'exp.sewan.introStrong', isStrong: true },
      { key: 'exp.sewan.intro2', isStrong: false },
    ]);

    const strongTexts = [...container.querySelectorAll('strong')].map(node => node.textContent);
    expect(strongTexts).toEqual(['Sophia GO']);
  });

  it('writes the texts of the active language', async () => {
    const container = renderSegments([{ key: 'exp.beepeers.proj1State' }]);

    await act(() => i18n.changeLanguage('en'));

    expect(container).toHaveTextContent(/^Delivered on time$/);
  });

  it.each([
    ['a key without translation', { key: 'exp.unknown' }],
    ['a group of texts', { key: 'exp.sewan', isStrong: true }],
    ['a missing key', {}],
    ['a key that is not a string', { key: 42 }],
  ])('leaves out %s, and keeps the other pieces', (_case, segment) => {
    const container = renderSegments([segment, { key: 'exp.beepeers.proj1State' }]);

    expect(container).toHaveTextContent(/^Livré dans les délais$/);
    expect(container.querySelector('strong')).not.toBeInTheDocument();
  });
});

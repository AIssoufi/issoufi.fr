import { render, screen } from '@testing-library/react';

import { renderHydrated } from '../../hydrationTestUtils.tsx';
import RichText from './RichText.tsx';

const TAGS = { accent: <strong className="accent" />, highlight: <em /> };

describe('RichText', () => {
  it('renders nothing without any props', () => {
    const { container } = render(<RichText />);

    expect(container).toBeEmptyDOMElement();
  });

  it('renders a text without tags as plain text', () => {
    const { container } = render(
      <RichText
        text="Paris, France"
        tags={TAGS}
      />,
    );

    expect(container.innerHTML).toBe('Paris, France');
  });

  it('renders each tagged part inside a copy of the element of its tag', () => {
    const { container } = render(
      <RichText
        text="J’ai découvert <highlight>Node.js et React</highlight> <accent>en 2017</accent>."
        tags={TAGS}
      />,
    );

    expect(container.innerHTML).toBe(
      'J’ai découvert <em>Node.js et React</em> <strong class="accent">en 2017</strong>.',
    );
    expect(screen.getByText('en 2017')).toHaveClass('accent');
  });

  it('gives the element the content of the tag in place of its own children', () => {
    const { container } = render(
      <RichText
        text="<accent>senior</accent>"
        tags={{ accent: <strong>junior</strong> }}
      />,
    );

    expect(container.innerHTML).toBe('<strong>senior</strong>');
  });

  it('renders the content of a tag that has no element as plain text', () => {
    const { container } = render(
      <RichText
        text="Développeur <unknown>fullstack</unknown> <accent>senior</accent>"
        tags={TAGS}
      />,
    );

    expect(container.textContent).toBe('Développeur fullstack senior');
    expect(container.querySelectorAll('*')).toHaveLength(1);
    expect(screen.getByText('senior').tagName).toBe('STRONG');
  });

  it('renders every tag as plain text without tags', () => {
    const { container } = render(<RichText text="Développeur <accent>senior</accent>" />);

    expect(container.innerHTML).toBe('Développeur senior');
  });

  it.each([
    ['null', null],
    ['a number', 42],
    ['an object', { text: 'senior' }],
  ])('renders nothing for a text that is %s', (_case, text) => {
    // A value of another type, as plain JavaScript could pass
    const { container } = render(
      <RichText
        text={text}
        tags={TAGS}
      />,
    );

    expect(container).toBeEmptyDOMElement();
  });

  it.each([
    ['null', null],
    ['a text', 'accent'],
    ['an array', [<strong key="accent" />]],
  ])('renders the tags as plain text for tags that are %s', (_case, tags) => {
    const { container } = render(
      <RichText
        text="<accent>senior</accent>"
        tags={tags}
      />,
    );

    expect(container.innerHTML).toBe('senior');
  });

  it('hydrates the text that the build renders without a mismatch', () => {
    const { container } = renderHydrated(
      <RichText
        text="Développeur <unknown>fullstack</unknown> <accent>senior</accent>"
        tags={TAGS}
      />,
    );

    expect(container.textContent).toBe('Développeur fullstack senior');
    expect(screen.getByText('senior')).toHaveClass('accent');
  });
});

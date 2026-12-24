import { render, screen } from '@testing-library/react';

import LegalSection from './LegalSection.tsx';

describe('LegalSection', () => {
  it.each([undefined, ''])('renders no heading without a title: %j', title => {
    render(<LegalSection title={title} />);

    expect(screen.queryByRole('heading')).not.toBeInTheDocument();
  });

  it('writes its title in a level 2 heading, before its paragraphs', () => {
    render(
      <LegalSection title="Hébergeur">
        <p>Cloudflare, Inc.</p>
      </LegalSection>,
    );

    const heading = screen.getByRole('heading', { level: 2, name: 'Hébergeur' });
    expect(heading.compareDocumentPosition(screen.getByText('Cloudflare, Inc.'))).toBe(
      Node.DOCUMENT_POSITION_FOLLOWING,
    );
  });
});

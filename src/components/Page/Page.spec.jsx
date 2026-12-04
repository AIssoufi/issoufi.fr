import { render, screen } from '@testing-library/react';
import styled from '@xstyled/styled-components';

import { MAIN_CONTENT_ID } from '../../constants/landmarks.ts';
import { declaredStyle } from '../../styleTestUtils.js';
import Page from './Page.tsx';

const getMain = () => screen.getByRole('main');

describe('Page', () => {
  it('renders without any props', () => {
    render(<Page />);
    expect(getMain()).toBeEmptyDOMElement();
  });

  it('renders its content in the main landmark of the page', () => {
    render(
      <Page>
        <h1>Projets</h1>
      </Page>,
    );

    expect(getMain()).toContainElement(screen.getByRole('heading', { name: 'Projets' }));
  });

  it('gives the main landmark the id that the skip link points to', () => {
    render(<Page />);
    expect(getMain()).toHaveAttribute('id', MAIN_CONTENT_ID);
  });

  it('fills the column of the content, so that the footer stays at the bottom', () => {
    render(<Page />);
    expect(declaredStyle({ element: getMain(), property: 'flex-grow' })).toBe('1');
  });

  it('keeps the class name it receives', () => {
    render(<Page className="custom-page" />);
    expect(getMain()).toHaveClass('custom-page');
  });

  it('can be extended with styled()', () => {
    const CenteredPage = styled(Page)`
      display: flex;
    `;
    render(<CenteredPage />);

    expect(getComputedStyle(getMain()).display).toBe('flex');
  });
});

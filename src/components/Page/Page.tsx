import type { ReactNode } from 'react';

import { MAIN_CONTENT_ID } from '../../constants/landmarks.ts';
import { Main } from './Page.styled.ts';

/** Props of {@link Page}. Every prop is optional. */
interface PageProps {
  /** Content of the page. */
  children?: ReactNode;
  /** Class name added by `styled(Page)`, so each page can extend the shared layout. */
  className?: string;
}

/**
 * Layout shared by every page, rendered as its `<main>` landmark, which the skip link of the app
 * points to (see {@link MAIN_CONTENT_ID}): the column of the content, beside the left column on
 * desktop and under the header below, which it fills down to the footer. Pages extend it with
 * `styled(Page)` in their own style file. A page has a single `<main>`, so the content inside it
 * never renders another one.
 *
 * @example
 * const HomePage = styled(Page)`
 *   padding-top: ${th.space(56)};
 * `;
 *
 * <HomePage>…</HomePage>
 */
const Page = ({ children, className }: PageProps) => (
  <Main
    id={MAIN_CONTENT_ID}
    className={className}
  >
    {children}
  </Main>
);

export default Page;

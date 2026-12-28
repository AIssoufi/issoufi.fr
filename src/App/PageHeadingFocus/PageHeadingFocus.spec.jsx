import { lazy, Suspense } from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Link, MemoryRouter, Route, Routes, useNavigate } from 'react-router';

import PageHeadingFocus from './PageHeadingFocus.tsx';

/** A page with its heading and a link to the other page. */
const Page = ({ title, linkTo }) => (
  <section>
    <h1>{title}</h1>
    <Link to={linkTo}>Go to {linkTo}</Link>
  </section>
);

/**
 * The projects page, loaded on its first visit like the lazy pages of the app. Made anew for each
 * render, so that every test waits for it.
 */
const createLazyProjects = () =>
  lazy(
    () =>
      new Promise(resolve => {
        setTimeout(() =>
          resolve({
            default: () => (
              <Page
                title="Projects"
                linkTo="/"
              />
            ),
          }),
        );
      }),
  );

/** Button outside the pages that goes back in the history, as the browser's back button. */
const BackButton = () => {
  const navigate = useNavigate();
  return <button onClick={() => navigate(-1)}>Back</button>;
};

/**
 * Renders two pages, the second one lazy, with the component after them, as in the app.
 * `useTransitions: false` makes the router show the new location at once, without waiting for
 * the page in a transition.
 */
const renderPages = ({ useTransitions } = {}) => {
  const LazyProjects = createLazyProjects();
  return render(
    <MemoryRouter useTransitions={useTransitions}>
      <BackButton />
      <Suspense fallback={null}>
        <Routes>
          <Route
            path="/"
            element={
              <Page
                title="Home"
                linkTo="/projects"
              />
            }
          />
          <Route
            path="/projects"
            element={<LazyProjects />}
          />
        </Routes>
        <PageHeadingFocus />
      </Suspense>
    </MemoryRouter>,
  );
};

describe('PageHeadingFocus', () => {
  it('renders nothing', () => {
    const { container } = render(
      <MemoryRouter>
        <PageHeadingFocus />
      </MemoryRouter>,
    );

    expect(container).toBeEmptyDOMElement();
  });

  it('leaves the focus alone on the first load', () => {
    renderPages();

    expect(screen.getByRole('heading', { name: 'Home' })).not.toHaveFocus();
    expect(document.body).toHaveFocus();
  });

  it.each([
    ['in a transition', true],
    ['at once', false],
  ])(
    'focuses the heading of a page loaded after a navigation by link %s',
    async (_case, useTransitions) => {
      renderPages({ useTransitions });

      await userEvent.click(screen.getByRole('link', { name: 'Go to /projects' }));

      // The heading shows before the focus that the end of the transition gives it
      await waitFor(() => expect(screen.getByRole('heading', { name: 'Projects' })).toHaveFocus());
    },
  );

  it('focuses the heading again after each navigation', async () => {
    renderPages();
    await userEvent.click(screen.getByRole('link', { name: 'Go to /projects' }));
    await waitFor(() => expect(screen.getByRole('heading', { name: 'Projects' })).toHaveFocus());

    await userEvent.click(screen.getByRole('link', { name: 'Go to /' }));

    expect(screen.getByRole('heading', { name: 'Home' })).toHaveFocus();
  });

  it('focuses the heading after a link to the current page', async () => {
    render(
      <MemoryRouter>
        <Page
          title="Home"
          linkTo="/"
        />
        <PageHeadingFocus />
      </MemoryRouter>,
    );

    await userEvent.click(screen.getByRole('link', { name: 'Go to /' }));

    expect(screen.getByRole('heading', { name: 'Home' })).toHaveFocus();
  });

  it('shows from its top the page that a link opens, then leaves it on the back button', async () => {
    const scrollTo = vi.spyOn(window, 'scrollTo');
    renderPages();
    expect(scrollTo).not.toHaveBeenCalled();

    await userEvent.click(screen.getByRole('link', { name: 'Go to /projects' }));
    await waitFor(() => expect(screen.getByRole('heading', { name: 'Projects' })).toHaveFocus());
    expect(scrollTo).toHaveBeenCalledExactlyOnceWith({ top: 0, behavior: 'instant' });

    await userEvent.click(screen.getByRole('button', { name: 'Back' }));

    expect(screen.getByRole('heading', { name: 'Home' })).toBeInTheDocument();
    expect(scrollTo).toHaveBeenCalledOnce();
  });

  it.each([
    ['only changes the language', '/en/'],
    ['leads to a section', '/#about'],
  ])('leaves the page where it is after a link that %s', async (_case, linkTo) => {
    const scrollTo = vi.spyOn(window, 'scrollTo');
    render(
      <MemoryRouter>
        <Link to={linkTo}>Link</Link>
        <h1>Home</h1>
        <section id="about">About</section>
        <PageHeadingFocus />
      </MemoryRouter>,
    );

    await userEvent.click(screen.getByRole('link', { name: 'Link' }));

    expect(scrollTo).not.toHaveBeenCalled();
  });

  it('leaves the focus on the language toggle when only the language of the page changes', async () => {
    render(
      <MemoryRouter initialEntries={['/projects']}>
        <Link to="/en/projects">English</Link>
        <h1>Projects</h1>
        <PageHeadingFocus />
      </MemoryRouter>,
    );

    await userEvent.click(screen.getByRole('link', { name: 'English' }));

    expect(screen.getByRole('link', { name: 'English' })).toHaveFocus();
    expect(screen.getByRole('heading', { name: 'Projects' })).not.toHaveFocus();
  });

  it('focuses the heading after a link to another page of the other language', async () => {
    render(
      <MemoryRouter initialEntries={['/projects']}>
        <Link to="/en/experiences">Experience</Link>
        <h1>Experience</h1>
        <PageHeadingFocus />
      </MemoryRouter>,
    );

    await userEvent.click(screen.getByRole('link', { name: 'Experience' }));

    expect(screen.getByRole('heading', { name: 'Experience' })).toHaveFocus();
  });

  it('scrolls to the section that a link names and focuses it, on the same page or another one', async () => {
    const scrollIntoView = vi.spyOn(Element.prototype, 'scrollIntoView');
    render(
      <MemoryRouter initialEntries={['/missing']}>
        <Routes>
          <Route
            path="/"
            element={
              <main>
                <h1>Home</h1>
                <section id="about">About</section>
                <section id="projects">
                  <Link to="/#about">About</Link>
                </section>
              </main>
            }
          />
          <Route
            path="*"
            element={<Link to="/#projects">Projects</Link>}
          />
        </Routes>
        <PageHeadingFocus />
      </MemoryRouter>,
    );

    await userEvent.click(screen.getByRole('link', { name: 'Projects' }));

    const projects = document.getElementById('projects');
    expect(projects).toHaveFocus();
    expect(scrollIntoView.mock.contexts.at(-1)).toBe(projects);

    await userEvent.click(screen.getByRole('link', { name: 'About' }));

    expect(document.getElementById('about')).toHaveFocus();
    expect(scrollIntoView.mock.contexts.at(-1)).toBe(document.getElementById('about'));
  });

  it('focuses the heading when the fragment of the link names no element', async () => {
    render(
      <MemoryRouter>
        <Link to="/#missing">Missing</Link>
        <h1>Home</h1>
        <PageHeadingFocus />
      </MemoryRouter>,
    );

    await userEvent.click(screen.getByRole('link', { name: 'Missing' }));

    expect(screen.getByRole('heading', { name: 'Home' })).toHaveFocus();
  });

  it('leaves the focus on the language toggle when only the language of a section changes', async () => {
    render(
      <MemoryRouter initialEntries={['/#about']}>
        <Link to="/en/#about">English</Link>
        <section id="about">About</section>
        <PageHeadingFocus />
      </MemoryRouter>,
    );

    await userEvent.click(screen.getByRole('link', { name: 'English' }));

    expect(screen.getByRole('link', { name: 'English' })).toHaveFocus();
  });

  it('leaves the focus alone on the back button of the browser', async () => {
    renderPages();
    await userEvent.click(screen.getByRole('link', { name: 'Go to /projects' }));
    await waitFor(() => expect(screen.getByRole('heading', { name: 'Projects' })).toHaveFocus());

    await userEvent.click(screen.getByRole('button', { name: 'Back' }));

    expect(screen.getByRole('heading', { name: 'Home' })).not.toHaveFocus();
    expect(screen.getByRole('button', { name: 'Back' })).toHaveFocus();
  });
});

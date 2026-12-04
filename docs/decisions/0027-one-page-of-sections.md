# 0027. Show the site as one page of sections

- Date: 2026-12-04
- Status: Accepted

## Context

The site had three pages in each language, the home page, the experiences and the projects, each with its route, its HTML file, its background photo and its link in a header bar, plus a not found page. The experiences and the projects loaded on demand, each from a chunk of its own, and a `shared` group of the build put the modules of the first load that they used too in a chunk of their own, so that a visitor of the home page did not download them twice.

The redesign of [#540](https://github.com/AIssoufi/issoufi.fr/issues/540) asks for one page that scrolls through four sections, About, Experiences, Projects and Contact, beside a left column that stays in place on desktop, with a menu that marks the section on screen.

## Decision

In the pull request of [#540](https://github.com/AIssoufi/issoufi.fr/issues/540):

- One page per language, `/` and `/en/`, holds the four sections. The links of the menu lead to their fragments (`/en/#projects`), and two `IntersectionObserver`s tell the menu which section is on screen.
- The former pages redirect with a 301 to their section (`/projects` to `/#projects`, in `public/_redirects`), since shared links and search engines still point to them. The app itself knows no such path.
- The sections ship in the main chunk; only the not found page loads on demand. The `shared` group of the build goes, since no lazy page shares the modules of the first load any more. The runtime of Rolldown keeps its chunk of its own, which the main chunk and the one of the not found page both import.
- The full texts of the experiences, which only the CV prints now, stay in `experiences.ts`, beside the texts of the app.

## Alternatives considered

- **Keeping a route per section**, each rendering the whole page scrolled to its section: two URLs for one content, which search engines would have to tell apart with canonical links, and a scroll on load that the fragment of the URL already gives.
- **Keeping the experiences and the projects lazy**, as chunks that the home page loads after its first paint: the build renders every section into the HTML, so the browser needs their code to hydrate them at once, and later chunks would delay the hydration of half of the page for the 14.8 kB gzip that theirs weighed.
- **Redirecting the former pages with a 302**: the sections stay where they are, and a 301 tells search engines to move the links that they keep to the home page.

## Consequences

Measured on 2026-12-04, with Node.js 26.14.0, on `develop` before the first commit of the branch (`f0b55d6`) and on the final state of the branch, built with `pnpm build`. Sizes from `pnpm size`, HTML files from `gzip -c <file> | wc -c`, tests from `vitest list --json` and `playwright test --list`, files from `find src -type f`.

| Figure                       | Before (`f0b55d6`)                                | After                  |
| ---------------------------- | ------------------------------------------------- | ---------------------- |
| HTML files in `dist/`        | 8                                                 | 4                      |
| `index.html`, gzip           | 9.3 kB                                            | 9.5 kB                 |
| First load, gzip             | 141.8 kB                                          | 143.8 kB               |
| All scripts, gzip            | 157.3 kB                                          | 144.4 kB               |
| Chunks                       | 7                                                 | 4                      |
| Main chunk, gzip             | 14.1 kB, with 6.3 kB in `shared`                  | 18.7 kB                |
| `vendor` chunk, gzip         | 121.0 kB                                          | 124.7 kB               |
| Lazy chunks, gzip            | 15.4 kB: experiences, projects and not found page | 0.6 kB: not found page |
| Files in `src/` (spec files) | 374 (114)                                         | 271 (85)               |
| Unit tests                   | 3,442, in 238 files                               | 2,651, in 203 files    |
| Browser tests                | 1,395, in 33 files                                | 634, in 21 files       |
| Lighthouse score, `/`        | not measured                                      | not measured           |

- A visitor downloads the whole site in its first load, 2.0 kB gzip more than the home page alone before, and nothing more as they scroll; the scripts of the site shrink by 12.9 kB gzip in all.
- The `vendor` chunk grows by 3.7 kB gzip: the `Trans` component of react-i18next, which the identity of the left column and the About section use to set words of a text apart, enters the first load.
- The browser tests ran each check on every page; with one page per language, they run fewer times, and those of the removed parts, the timeline of the experiences, the pagination and the likes of the projects and the background photos, went with them.
- A shared link to a former page opens its section after the redirect, but the single-page app itself shows the not found page at those paths, which only the server redirects.
- Lighthouse was not run for this change.

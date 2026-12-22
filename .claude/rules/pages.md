---
paths:
  - 'src/pages/**'
  - 'src/App/**'
  - 'src/components/Page/**'
  - 'src/components/StatusPage/**'
  - 'src/utils/pages.ts'
---

# Pages

- Every route needs its entry in `PAGES` (`src/utils/pages.ts`), which generates its HTML file in each language: without it, a reload returns a 404, since `404.html` turns off the single-page fallback of Cloudflare.
- A page extends `Page`, its one `<main>`, has exactly one `h1` (a `VisuallyHidden` one when the design shows none), which `PageHeadingFocus` focuses, and headings that skip no level. Its spec checks the `main` and the `h1`.
- Import a lazy page from its own folder, never through a barrel, which would put it back in the main chunk.

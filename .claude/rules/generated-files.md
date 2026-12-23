---
paths:
  - 'src/i18n/**'
  - '**/.data/**'
  - 'src/pages/Home/**'
  - 'src/theme/**'
  - 'src/constants/**'
  - 'src/utils/**'
  - 'public/**'
  - 'scripts/{cv,og-image,icons,utils}/**'
---

# Generated files

They are committed, and the CI never builds them. Run the generator in the pull request of the change:

- After a change of a text, a data file or a page that the CV reads: `pnpm cv`, then look at both PDFs and commit them with `scripts/cv/fingerprints.json`.
- After one of the home texts, colors or fonts: `pnpm og-image`.
- After one of the logo (`src/constants/logo.ts`) or the theme colors: `pnpm icons`.

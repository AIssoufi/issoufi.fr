---
paths:
  - 'src/i18n/**'
  - '**/.data/**'
  - 'src/pages/Home/Experiences/**'
  - 'src/pages/Home/Projects/**'
---

# Texts and data

- Every text goes in both `src/i18n/fr/` and `src/i18n/en/`: in `app.ts`, but the full texts of the experiences, which only the CV prints, in `experiences.ts`. `fr.ts` and `en.ts` only gather them.
- A data file (`.data/*.json`) names its texts by translation key.
- Add an experience to `src/pages/Home/Experiences/.data/experiences.json`, never to the JSX: the CV reads it.
- The `id` of a project is its React key: an integer that no other project shares.

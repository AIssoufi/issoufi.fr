---
paths:
  - 'public/**'
  - 'src/**'
  - 'vite/**'
  - 'vite*.config.ts'
---

# Assets and Vite configs

- Write the URL of a file of `public/` as one whole string (`'/chess-480.webp'`): the standalone build rewrites it, and misses a URL built from parts.
- Write images with the `cwebp` commands of [docs/assets/screenshots.md](../../docs/assets/screenshots.md), whose sizes the specs check.
- Every file of `assets/` needs a hash of its content in its name: browsers keep it a year.
- Node.js loads `vite.config.ts` and `vite.standalone.config.ts` as they are (`--configLoader native`): a JSON import of a module that they load, in `src/` too, says `with { type: 'json' }`, or the build fails.
- Never make `vite.config.ts` or the app depend on the standalone config.

---
paths:
  - '**/*.spec.{js,jsx,ts}'
  - '**/*{T,t}estUtils*'
  - 'e2e/**'
---

# Tests

- Specs sit next to the code: `*.spec.jsx` for components, `*.spec.ts` for helpers and hooks, `*.spec.js` for the script helpers and the JavaScript test helpers. What needs a layout is tested in Chromium (`e2e/*.e2e.ts`, after `pnpm build`).
- Read the pitfalls of [docs/testing.md](../../docs/testing.md#pitfalls) before writing a test: the setup wraps every render in the theme and fails a test that logs with `console.error`, styles are read through the CSSOM (`src/styleTestUtils.js`), jsdom has no layout nor `matchMedia`, and a browser test waits for the animations before measuring.
- Check that a new test fails without its fix at every size it covers.

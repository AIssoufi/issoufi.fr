# Preview server

`pnpm preview` serves the production build as Cloudflare Pages does, so that a test never passes at a URL that production redirects (`e2e/redirects.e2e.ts`). It compares the case of a path, even on the disk of macOS, which ignores it.

It answers a request in this order:

1. **The routes that Cloudflare Pages answers itself** (`cloudflareRoutes`, helpers in `vite/preview/redirects.ts`), before any file:
   - The source of a rule of `dist/_redirects`, read with `parseRedirectRules`, the parser of the CI check, gets the status and the target of its rule with any method, carrying the security headers and the query of the request (`/code?a=1` to the repository with `?a=1`). The query of a target that has one wins over the query of the request.
   - The whole path is compared as it was sent: `/code/` needs a rule of its own, and `/Code` and `/c%6Fde` get the not found page.
   - A path that names a file of the build, case included, by another path than its canonical one gets a 308 to that path, relative and with the query of the request, carrying the security headers and no `Cache-Control`: `/en` to `/en/`, `/projects/` and `/projects.html` to `/projects`, `/index.html` to `/`.
   - `/_headers` and `/_redirects` get the not found page with the status 404.
2. **A file of the build**, with the `Cache-Control` that the rules of `HEADER_RULES` give its path, those that the build writes to `_headers`, in place of the `no-cache` of Vite (`getCacheControl` in `vite/preview/utils/headers.ts`): a browser keeps the hashed files of `assets/` a year, rather than revalidating them on each load of a test.
3. **The not found page**, for a path that names no file, case included: the closest one up its folders, `en/404.html` under `/en/` and `404.html` elsewhere, with the status 404 (`vite/preview/middlewares/notFoundPages.ts`). The tests check that status and the `noindex` of the page.

It sends the CORS headers of Cloudflare Pages, `Access-Control-Allow-Origin: *` and no `Vary` (`PREVIEW_CORS` in `vite/preview/constants.ts`), in place of the `Vary: Origin` of Vite. That one made WebKit download a web font again on each load of a page, since it requests the font with an `Origin` header for its preload and without one for its `@font-face` (`e2e/font-cache.e2e.ts`).

It does not reproduce:

- a source with a splat or a placeholder, which only matches itself, since the rules of the site have none;
- the redirect of a path with a double slash (`/en//projects/`);
- the `Content-Type: text/plain` of a redirect.

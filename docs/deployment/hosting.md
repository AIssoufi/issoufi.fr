# Hosting

## Environments

The site is static, hosted on Cloudflare Pages.

| Source       | Deployed to                                   |
| ------------ | --------------------------------------------- |
| `main`       | production, [issoufi.fr](https://issoufi.fr/) |
| `develop`    | a preview, `develop.issoufi-fr.pages.dev`     |
| Pull request | a preview, `<branch>.issoufi-fr.pages.dev`    |

Only a tested build goes online, and a smoke test then checks the deployed site.

## Short links

`public/_redirects` holds the redirects that Cloudflare Pages serves, in 302 so that a target can change: the earlier CVs, which recruiters may still hold, link to `issoufi.fr/code`, the repository, and `issoufi.fr/method`, the [AI workflow](../ai-workflow/README.md). The CVs of today no longer print them, to fit on one page. Cloudflare Pages compares the whole path, so each short link has a second rule for its form with a trailing slash, `/code/` and `/method/`, with the same target. A short link has no language prefix, and its spec checks that no page nor file of the site uses its path. The smoke test requests each one on the deployed site and expects its target in one hop; a redirect whose source holds a splat (`*`) or a placeholder (`:name`) gets no check.

## HTTP headers

- Every file gets security headers: a Content Security Policy, HSTS, a Permissions-Policy, frame protection, `X-Content-Type-Options` and a Referrer-Policy.
- Cloudflare sends these last two by default. The site states them with the same values, so that `pnpm preview` and the browser tests run under them, and a change of those defaults changes nothing here.
- The Content Security Policy allows the files of the site only, and no inline script.
- HSTS asks a browser to open `issoufi.fr` over HTTPS only, for a year after each response that sends it. It covers this host alone. Its subdomains (`includeSubDomains`) and the preload list of the browsers wait for a decision of the site owner ([#402](https://github.com/AIssoufi/issoufi.fr/issues/402)): the mail names that OVH serves under the domain (`mail`, `smtp`, `imap`, `pop3`, `autoconfig` and `autodiscover`) have no certificate for their name, so a browser that applied HSTS to them would refuse to open them.
- To undo HSTS, the site sends `max-age=0`: a browser forgets the rule at its next visit over HTTPS, and one that does not come back keeps it until its year ends.
- The files whose name holds a hash of their content are cached for a year; the others are revalidated.

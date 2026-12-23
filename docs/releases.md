# Releases

## Versions and changelog

- [release-please](https://github.com/googleapis/release-please) writes the version and [`CHANGELOG.md`](../CHANGELOG.md) from the Conventional Commits.
- Never edit the changelog by hand.
- `fix` raises the patch version, `feat` the minor one, a breaking change the major one.
- The changelog lists the features, fixes, performance changes, refactors, reverts and docs.
  `build`, `ci`, `test`, `style` and `chore` commits stay out of it.

## Daily release

1. Each push to `develop` updates a release pull request, with the next version and its changelog.
2. Every morning, the daily workflow waits for the CI of that pull request, then merges it. When GitHub holds its runs, the CI and the lint of its title, it tries to approve them first.
3. The merge tags the version, and publishes a GitHub release with the standalone build attached.
4. The production deploy that follows ships it.

When a release cannot be made, the workflow says why, the deploy goes on, and the next morning tries again.

## Standalone build

Each release attaches `issoufi.fr-vX.Y.Z.zip`: the code of the site in one `index.html`, next to its images and CVs, with a `README.txt` and the `LICENSE.md` of the repository.

- It opens from the disk with a double click, with no server, and works offline.
- `pnpm build:standalone` builds it from the production config, with a hash router and relative URLs.
- `standalone-build.yml` attaches it to each new release.
- To add it to an existing release, run that workflow with its tag: `gh workflow run standalone-build.yml -f tag=vX.Y.Z`, or from the Actions tab.
- The production build does not depend on it.
- Write each URL of a file of `public/` as one whole string, so that this build can rewrite it. It rewrites the URLs of the files at the root of `public/` only, so a file that a URL names, such as a project animation, sits at the root, never in a subfolder.
- It holds no file that only a server or a crawler reads: no other page, web app manifest, `_headers`, `_redirects`, `sitemap.xml` or `robots.txt`. It copies the files of `public/` itself, without those of `SERVER_ONLY_FILE_NAMES` (`vite/standalone/constants.ts`): add a new server file of `public/` to that list.

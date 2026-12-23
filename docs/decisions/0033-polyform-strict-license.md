# 0033. License the code under PolyForm Strict

- Date: 2026-12-23
- Status: Accepted

## Context

The repository is public, and never had a license: no license file, no `license` field in `package.json`, no word in the README. Somebody who found it could not know whether they may even run the code. The site owner wants people to read it, download it and run it for a noncommercial purpose, and nothing else.

## Decision

In the pull request of [#707](https://github.com/AIssoufi/issoufi.fr/issues/707), the code goes under the [PolyForm Strict License 1.0.0](https://polyformproject.org/licenses/strict/1.0.0), which the site owner chose for all his public repositories:

- `LICENSE.md` holds the official text word for word, under the copyright line. A changed text would no longer be this license, so `.prettierignore` keeps Prettier away from it.
- `package.json` says `SEE LICENSE IN LICENSE.md`, the form that npm gives to a license without an SPDX identifier.
- The README says what is allowed, what is not, and what belongs to others and keeps its own license.

## Alternatives considered

- **No license**: every right stays reserved, so nobody may count on being allowed to run the code.
- **An open source license**, such as MIT: it lets anybody change the code, publish it again and sell it.
- **PolyForm Noncommercial 1.0.0**, of the same family: it forbids the commercial uses, but lets anybody change the code and publish it again.

## Consequences

No figure moves: no code, page or dependency changes.

- The project is not open source, and no text may call it so.
- The [terms of GitHub](https://docs.github.com/en/site-policy/github-terms/github-terms-of-service#5-license-grant-to-other-users) apply beside the license: as long as the repository is public, the users of GitHub may view it and fork it there. Only a private repository would prevent it.
- A file that comes from somebody else needs its license beside it, or its origin in the README.

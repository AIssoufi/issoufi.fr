# Setup by the site owner

Done in the repository settings, never by a workflow or an agent:

- **Deploy key** with write access, its private key in the `DEPLOY_KEY` secret: the daily workflow pushes to `main` with it.
  To replace it, create an ed25519 key pair, add its public key with write access, store its private key in `DEPLOY_KEY`, then delete the old key.
- **Rulesets** on `main` and `develop`: pull requests with passing checks only. The deploy key may bypass the one of `main`.
- **Redirects**, in the Cloudflare zone of `issoufi.fr`: a redirect rule sends `http*://www.*` to `https://issoufi.fr/` in 301, with its path and query, so that a request over HTTP reaches it in one hop, without going through _Always Use HTTPS_ first; that setting sends `http://issoufi.fr/` to HTTPS.
- **Cloudflare secrets**: `CLOUDFLARE_API_TOKEN`, a token with the _Account → Cloudflare Pages → Edit_ permission, and `CLOUDFLARE_ACCOUNT_ID`. The automatic builds of Cloudflare stay paused: the CI deploys the site.
- **Deploy trigger**, the Cloudflare Worker `issoufi-fr-deploy-trigger`, deployed from `scripts/deploy-trigger/` by the site owner, never by the CI:
  1. Create a fine-grained personal access token limited to this repository, with the _Actions: Read and write_ permission alone, besides the _Metadata: Read_ that GitHub adds, and an expiry date.
  2. Deploy the Worker: `pnpm exec wrangler deploy --config scripts/deploy-trigger/wrangler.jsonc`.
  3. Store the token as its `GITHUB_DISPATCH_TOKEN` secret, which stays in Cloudflare, never in the repository: `pnpm exec wrangler secret put GITHUB_DISPATCH_TOKEN --config scripts/deploy-trigger/wrangler.jsonc`.
  4. Store a new token before this one expires. Without a valid token, each run of the Worker fails, with the answer of GitHub in its logs (_Workers & Pages → issoufi-fr-deploy-trigger → Logs_), and only GitHub's schedule deploys, late.

  To try it: `pnpm exec wrangler dev --test-scheduled --config scripts/deploy-trigger/wrangler.jsonc`, with the token in `scripts/deploy-trigger/.dev.vars`, then open `http://localhost:8787/__scheduled`. Outside 6:00 to 7:00 in Paris, it only logs why it starts nothing.

- **Release GitHub App**, optional: the `RELEASE_APP_CLIENT_ID` variable and the `RELEASE_APP_PRIVATE_KEY` secret. The runs of the release pull request then start without approval ([steps in #268](https://github.com/AIssoufi/issoufi.fr/pull/268)). Without the App, GitHub holds them, and the daily release approves those of the workflows that run on pull requests: `ci.yml` and `pull-request-title.yml`.

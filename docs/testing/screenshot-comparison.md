# Screenshot comparison

`pnpm test:visual` shows what a change draws differently, page by page.

- It builds the working tree and its base, the commit where it left `origin/develop`, then screenshots every page in both languages, on a phone, a tablet, a laptop and a desktop screen.
  Run `git fetch origin` first; `--base <ref>` compares with another branch. It takes about a minute.
- It checks the base out in a git worktree beside the project, `issoufi.fr.ISF-35.visual-base` beside `issoufi.fr.ISF-35`, and removes it at the end, or at the next run when one stopped halfway. Beside the project, the install of the base hard-links the packages of the pnpm store on the same disk; under the tmpfs of `/tmp`, pnpm copied them into a store of its own, about 600 MB of memory per run. Inside the project, Node.js would not strip the types of its configs under `node_modules`, and the tools of the project would read it. Two runs in the same checkout at once would share that worktree and the port of the preview server.
- The screens of the base are the expected ones. A changed screen does not fail the run, since the change may mean it; a page that does not load does.
- Both builds render alike: a fixed date, reduced motion, and every image and font loaded.
- The HTML report shows each changed screen before and after the change, with their diff and a slider: `pnpm exec playwright show-report visual-report`.
- On a pull request, the `visual` job lists the changed screens in its summary and uploads the report as its `visual-report` artifact. No ruleset requires it.

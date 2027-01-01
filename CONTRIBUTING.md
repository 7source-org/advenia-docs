# Contributing

Contributions are licensed under the [Apache License 2.0](LICENSE), like the rest of the repository.

## Commit conventions

Use English Conventional Commits and the same format for pull request titles.
Start the summary with a lowercase imperative verb, keep the header within 72 characters and omit a final period.
Use an optional lowercase scope, for example `fix(i18n): correct language selection`.

- Choose feat, fix, docs, test, refactor, perf, build, ci, style, chore or revert. Reserve style for formatting.
- Describe the actual first change at initialization. Mark breaking changes with ! and explain migration in the body.
- Keep one coherent change and its tests together. Preserve credits. Cite public issues and keep local scratch notes out of commits.
- Use feat/, fix/, refactor/ or docs/ branches.
- Use Semantic Versioning, v-prefixed tags and Keep a Changelog for releases.

Husky checks commit messages locally. CI validates commit messages and pull request titles.
Local planning is optional. You can contribute from a standalone clone.

## Linear history

Start each focused branch from the latest `main`. Fetch and rebase your own branch onto
`origin/main` (or local `main` when working offline). Coordinate before rebasing shared work.
Fold temporary fixes into their changes with interactive rebase. Keep independent commits and coauthor credits.

Run checks after rebasing. Use **Rebase and merge** for approved pull requests once all required checks pass.
For local integration, fast-forward `main` with `git merge --ff-only <branch>`. Never force-push `main`.
Delete the topic branch after integration. Merge commits and squash merges are prohibited.

Configure each clone to accept only fast-forward pulls and merges. If a pull rejects divergence, inspect
the changes and explicitly rebase your topic branch. Commit or stash work before resolving conflicts.

```sh
git config --local pull.rebase true
git config --local pull.ff only
git config --local merge.ff only
git config --local rebase.autoStash true
git config --local fetch.prune true
```

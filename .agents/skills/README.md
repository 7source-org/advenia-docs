# Skills

Every skill of [mattpocock/skills](https://github.com/mattpocock/skills) is installed here, unchanged, by the
[`skills` CLI](https://github.com/vercel-labs/skills) — including those this repo doesn't use yet. `.agents/skills/` is
the shared location every agent that follows the convention reads (Codex among them); Claude Code reads
`.claude/skills/`, where each skill is a relative symlink to its folder here, so there is a single copy. `skills-lock.json`
(repository root) records the source commit and hash of each one. Never edit a skill here: the next update overwrites
it. Project guidance lives in [`AGENTS.md`](../../AGENTS.md) and the [agent workflow](../../docs/agents/workflow.md).

Installed skills are excluded from markdownlint and Prettier, so they stay byte-identical to upstream.

## Commands

```bash
# Update every skill to upstream's latest (project scope), then review the diff and commit it with skills-lock.json
npx skills@latest update --project --yes

# Restore exactly what skills-lock.json records (e.g. after deleting a skill folder by accident)
npx skills@latest experimental_install

# Install from scratch (the command that created this folder and the links in .claude/skills/)
npx skills@latest add mattpocock/skills --skill '*' --agent claude-code --agent codex --yes
```

Adding an agent that reads its own folder: add `--agent <id>` and re-run the install; it links that folder here too.
On Windows, clone with symlinks enabled (`git config --global core.symlinks true`, Developer Mode on) or the links in
`.claude/skills/` check out as plain text files.

## After an update

Read the diff of the skills you rely on (`implement`, `code-review`, `to-spec`, `to-tickets`, `tdd`, `grill-with-docs`,
`wayfinder`): if a step now conflicts with the rules in `AGENTS.md`, change `AGENTS.md`, not the skill.
`setup-matt-pocock-skills` edits `CLAUDE.md` when it exists; here the `## Agent skills` block lives in `AGENTS.md`, so
point it there when re-running it.

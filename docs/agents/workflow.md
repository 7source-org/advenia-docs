# Agent workflow

The [Matt Pocock skills](https://github.com/mattpocock/skills) are pinned in `skills-lock.json` and shared between
Codex and Claude Code. See the [skills README](../../.agents/skills/README.md) for installation and updates.

## Planning

- Use `/grill-with-docs` to resolve questions, `/to-spec` to capture decisions, and `/to-tickets` to turn the
  spec into implementable tickets. Use `/wayfinder` when the effort needs a map across sessions.
- Record decisions in the spec or map when they are made. Give tickets concrete acceptance examples and put
  dependencies in the [local tracker](issue-tracker.md).
- When working in batches, record tickets and their dependency order in `.scratch/<effort>/batches.md`.

## Implementation and review

- Use `/implement` on the selected tickets in dependency order. Use `/tdd` for code behavior and verify
  user-facing page and documentation changes in a browser when applicable.
- Run `npm run check` before handing off work. Review changes against their tickets, `AGENTS.md`, and the
  relevant domain documents.
- Record the checks and any outstanding work in the active ticket or batch plan when pausing a multi-session effort.

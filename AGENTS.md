# Advenia Docs

This repository is for Advenia's public website and documentation, using Fumadocs. The Advenia application is the
source of truth for product behavior. Use its product documentation and code when documenting a feature.

Communicate with the user in Brazilian Portuguese, including progress updates, questions, and final responses.
Use English for code, internal engineering documents, and commits unless the user specifies otherwise. Write public
content in the language of its intended audience and use the Advenia design system for the site's visual language.

## Development

- Use Node.js 24 and npm. Run `npm ci` to install the pinned dependencies.
- Use `npm run typecheck` for fast TypeScript feedback, `npm run check` for all checks, and `npm run check:fix` to
  format the project and run lint, type checking, and unit tests.
- When working with Next.js or Fumadocs, check the documentation for the version installed in the project before
  relying on framework APIs. Next.js ships its versioned documentation in `node_modules/next/dist/docs/`.

## Workflow

Follow the [linear history policy](CONTRIBUTING.md#linear-history). Rebase topic branches and preserve
independent commits. Integrate locally with fast-forward only. Never create a merge commit or force-push main.

Follow the [commit conventions](CONTRIBUTING.md#commit-conventions). Keep local planning out of code commits.

Read [the agent workflow](docs/agents/workflow.md) before planning with the Matt Pocock skills, implementing a
batch, or reviewing a change. The installed skills are shared by Codex and Claude Code. Keep them unchanged and
record project-specific guidance here or in `docs/agents/`.

## Agent skills

### Issue tracker

Use local Markdown specs and tickets under `.scratch/`. See [the issue tracker guide](docs/agents/issue-tracker.md).

### Triage labels

Use the local `Status:` conventions in [the issue tracker guide](docs/agents/issue-tracker.md).

### Domain docs

Use the root `GLOSSARY.md` and `docs/adr/` as terms and decisions are recorded. See [the domain guide](docs/agents/domain.md).

# Issue tracker: Local Markdown

Keep plans in an optional ignored `.scratch` folder or link. Create a local folder only when needed.
Keep durable product decisions in `docs/`.

## Conventions

- One feature per directory: `.scratch/<feature-slug>/`
- The spec is `.scratch/<feature-slug>/spec.md`
- Implementation issues are one file per ticket at `.scratch/<feature-slug>/issues/<NN>-<slug>.md`, numbered from `01`,
  never a single combined tickets file
- Triage state is recorded as a `Status:` line near the top of each issue file: `ready-for-agent` when the ticket is
  published, `done` once its work is complete
- Comments and conversation history append to the bottom of the file under a `## Comments` heading

## When a skill says "publish to the issue tracker"

Create a new file under `.scratch/<feature-slug>/` (creating the directory if needed).

## When a skill says "fetch the relevant ticket"

Read the file at the referenced path. The user will normally pass the path or the issue number directly.

## When work on a ticket is finished

Tick the acceptance criteria the completed work satisfies, set `Status: done`, and append a `## Comments` entry summarizing
the changes and checks. A ticket is unblocked when every ticket in its `Blocked by` line is `done`.

## Session checkpoints

Use the existing planning record or the batch plan (the active ticket's `## Comments` if there is no batch plan).
Record the checks that passed, unfinished work, the next step, and any relevant commits. For an implementation
batch, record its starting commit when available so the next session can recover the review base.

When another batch is planned, give the resume command with the repo-relative batch plan path and the batch number,
for example `/implement .scratch/<feature>/batches.md batch <number>`. When the last planned batch is complete, state
that implementation is complete and link any remaining follow-up to its tracker entry.

## Wayfinding operations

Used by `/wayfinder`. The **map** is a file with one **child** file per ticket.

- **Map**: `.scratch/<effort>/map.md` (the Notes / Decisions-so-far / Fog body).
- **Child ticket**: `.scratch/<effort>/issues/NN-<slug>.md`, numbered from `01`, with the question in the body. A
  `Type:` line records the ticket type (`research`/`prototype`/`grilling`/`task`); a `Status:` line records
  `claimed`/`resolved`.
- **Blocking**: a `Blocked by: NN, NN` line near the top. A ticket is unblocked when every file it lists is `resolved`.
- **Frontier**: scan `.scratch/<effort>/issues/` for files that are open, unblocked, and unclaimed; first by number
  wins.
- **Claim**: set `Status: claimed` and save before any work.
- **Resolve**: append the answer under an `## Answer` heading, set `Status: resolved`, then append a context pointer
  (gist + link) to the map's Decisions-so-far in `map.md`.

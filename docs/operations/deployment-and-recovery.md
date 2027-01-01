# Deployment, Hosting, and Whole-Site Recovery Runbook

This runbook documents how `advenia.7source.org` is hosted on Vercel, how pull request previews and automatic `main`
deployments are gated, how post-deployment smoke alerts work, and how to roll back the entire site as a single unit.

## Hosting Architecture

- **Platform:** Vercel hosting the single Next.js App Router application on the **Node.js runtime** (declared in
  [vercel.json](../../vercel.json), `src/app/api/search/route.ts`, and `src/app/[lang]/og/route.tsx`).
- **Rendering model:** All institutional pages (`/en`, `/pt`, `/es`), documentation pages (`/[lang]/docs/[[...slug]]`),
  `sitemap.xml`, `robots.txt`, and `icon.svg` are prerendered at build time via `generateStaticParams()`. Entry-point
  negotiation (`/` and `/docs`), Docs search (`/api/search`), and OpenGraph cards (`/[lang]/og`) execute on the
  Node.js runtime.
- **Star count:** The pages show the number of GitHub stars and refresh it every hour. Set `GITHUB_TOKEN` on Vercel
  (no permissions needed) so that GitHub does not refuse the request. Without an answer the link has no number.
- **Domain and DNS:** 7Source manages DNS and points `advenia.7source.org` to the Vercel production project.
- **Version-controlled redirects:** Permanent redirects and historical anchor aliases live under version control in
  `src/lib/i18n/redirects.json` and are enforced identically by `next.config.mjs` and `src/proxy.ts`.

## Machine-readable Docs

Each build and development server startup generates `/{lang}/llms.txt`, `/{lang}/llms-full.txt` and
`/{lang}/markdown/{id}.md` for `en`, `pt` and `es`. The Markdown directories contain generated files only.
After editing guides, navigation or the API reference, run `npm run generate:docs` to refresh local copies.
Run `npm run verify:docs` to compare the existing files with a fresh rendering without overwriting them.
On a clean checkout `npm run check` initializes the files first. After building, `npm run verify:site` compares
the served files against the same revision and checks source URLs against the sitemap.

## Protected Pull Request Previews

- Every pull request generates a Vercel Preview deployment.
- **Deployment Protection** must remain enabled for Preview deployments so only authorized collaborators can access
  them by default.
- External reviewers can be granted access to a specific preview using Vercel **Shareable Links** without exposing
  all previews publicly.
- **Search engine exclusion:** Whenever `VERCEL_ENV !== "production"` (or `ALLOW_INDEXING=false`), the application
  automatically emits:
    - `X-Robots-Tag: noindex, nofollow` HTTP headers (`next.config.mjs` and `src/proxy.ts`),
    - `<meta name="robots" content="noindex, nofollow">` in page metadata (`src/lib/seo/metadata.ts`), and
    - `Disallow: /` in `/robots.txt` (`src/app/robots.ts`).
- To allow automated post-deployment smoke tests to inspect protected previews, configure the repository secret
  `VERCEL_AUTOMATION_BYPASS_SECRET` matching Vercel's Protection Bypass for Automation secret.

## Publication Workflow and CI Gates

- **Automatic production publication:** Merging a pull request into `main` publishes automatically to
  `advenia.7source.org` once all required GitHub Actions checks in
  [CI Quality Gates](../../.github/workflows/ci.yml) pass. No extra human deployment approval is required.
- **Independence from product releases:** Advenia product releases do **not** trigger site builds, deployments, or
  automated documentation edits. Documentation updates happen only through explicit repository changes.
- **Required CI checks (`.github/workflows/ci.yml`):**
    1. `npm run check` (ESLint, markdownlint, TypeScript `tsc --noEmit`, Prettier check, and Vitest unit/search suites).
    2. `npm run build` (production Next.js build and static prerendering).
    3. `npm run verify:site` against the local production build. It reads every page of the sitemap with its metadata
       and sharing card, follows all links and anchors, compares the Markdown copies, and checks redirects and search.
       In a browser it changes the language and the theme, pauses the animations, searches, opens the phone menu,
       zooms a screen, filters the glossary, confirms that the API reference sends nothing, and runs the accessibility rules on each kind of
       page in three languages and two themes.
    4. Preview build verification confirming `noindex, nofollow` and `Disallow: /` in preview mode.

## Deployed site check

The [workflow](../../.github/workflows/site-check.yml) runs `npm run verify:site` against each deployment when
Vercel sets its `Vercel` commit status to success, and reports **Deployed site check** on the deployed commit.
It also fails when a preview answers an anonymous request.

Restrict the `launch-verification` environment to trusted revisions. Set the repository variable
`VERCEL_DEPLOYMENT_SUFFIX` to the team suffix (use `team-name` for `project-hash-team-name.vercel.app`) and supply
`VERCEL_AUTOMATION_BYPASS_SECRET`. The workflow accepts events from `vercel[bot]` only and refuses commits that
head no branch in this repository, such as those from forks. Preview addresses come from the branch name, so keep
it short enough for a 63-character host label.

To check any deployment by hand, run `npm run verify:site -- --base-url <address>`. Without an address the command
serves the local production build. Chromium with simulated screens does not replace a test on a real phone.

## Post-Deployment Smoke Verification and Alerts

- [Post-Deployment Smoke Verification](../../.github/workflows/post-deploy-smoke.yml) runs automatically on every
  successful Vercel deployment (production and preview), on a 6-hour availability schedule against
  `https://advenia.7source.org`, and on manual `workflow_dispatch`.
- The smoke suite (`scripts/smoke-test.ts`) verifies availability, core localized pages, entry-point redirects
  (`/` and `/docs`), version-controlled permanent redirects, `sitemap.xml`, `robots.txt`, `/icon.svg`, and
  `/api/search` in English, Brazilian Portuguese, and Latin American Spanish.
- When a production or scheduled smoke test fails, the workflow fails (notifying repository maintainers via GitHub
  Actions notifications) and automatically opens an alert issue linking the failed run and this runbook.
  The next check that passes closes it: production checks close production alerts, and a check of any preview closes
  preview alerts.

## Whole-Site Recovery Runbook (Vercel Instant Rollback)

Because the institutional page, Docs pages, translations, localized images, redirects, and search index are
built and deployed together as a single immutable Vercel deployment, recovery restores the entire site as one unit.

### 1. Assess the Incident

1. Inspect the failed [Post-Deployment Smoke Verification](../../.github/workflows/post-deploy-smoke.yml) run or
   production error logs in Vercel.
2. Confirm whether the issue affects availability, routing, translations, images, metadata, or Docs search on
   `https://advenia.7source.org`.

### 2. Restore the Last Known Good Deployment

1. Open the Advenia Docs project in the Vercel Dashboard and navigate to **Deployments**.
2. Locate the most recent **Production** deployment whose smoke tests passed.
3. Select the deployment menu (`...`) and choose **Instant Rollback** (or run `vercel rollback` with authorized CLI
   credentials).
4. Confirm the rollback. Vercel immediately reassigns `advenia.7source.org` to the last known good deployment as one
   unit—restoring the institutional page, Docs, translations, images, redirects, and search index together.
5. Verify recovery by running:

```bash
npm run smoke-test -- --base-url https://advenia.7source.org
```

> [!IMPORTANT]
> Vercel Instant Rollback **pauses automatic production domain assignment** for subsequent pushes to `main` until an
> authorized maintainer explicitly promotes a new validated deployment.

### 3. Fix Forward and Resume Automatic Production Assignment

1. Create a pull request with the root-cause fix and regression tests.
2. Verify that **CI Quality Gates** pass and inspect the protected pull request preview.
3. Merge the validated fix into `main` so Vercel builds a fresh production candidate deployment.
4. Run smoke tests against the candidate deployment URL:

```bash
npm run smoke-test -- --base-url <candidate-deployment-url>
```

1. In the Vercel Dashboard (or via `vercel promote <candidate-deployment-url>`), **explicitly promote** the validated
   deployment to Production.
2. Confirm that `advenia.7source.org` serves the promoted deployment, re-run the production smoke test, and confirm
   that automatic production domain assignment on `main` merges has resumed.

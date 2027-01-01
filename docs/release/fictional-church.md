# Canonical Fictional Church Specification

Every tutorial, task guide, reference example, screenshot, and interactive walkthrough across the Advenia public site
uses one consistent fictional Church defined in machine-readable form at
[fictional-church.json](../../src/lib/fictional-church/fictional-church.json) and validated by
[spec.ts](../../src/lib/fictional-church/spec.ts).

## Church identity

- **Slug:** `esperanca-central`
- **Seeded name:** `Esperança Central`
    - **English (`en`):** Hope Central Church
    - **Brazilian Portuguese (`pt-BR`):** Igreja Esperança Central
    - **Latin American Spanish (`es-419`):** Iglesia Esperanza Central
- **Country / Time zone / Default language:** `BR` / `America/Sao_Paulo` / `pt-BR`
- **Example Instance domain:** `advenia.example.org` (RFC 2606 synthetic domain)

## People and representative roles

All email addresses use `@example.org`.

| ID                | Name                | Email                         | Roles                                 | Ministries             | Scenarios covered                                                      |
| ----------------- | ------------------- | ----------------------------- | ------------------------------------- | ---------------------- | ---------------------------------------------------------------------- |
| `daniel-costa`    | Daniel Costa        | `daniel.costa@example.org`    | Instance administrator                | —                      | Hosting, creating the Church, WhatsApp providers, Church transfers     |
| `helena-rocha`    | Helena Rocha        | `helena.rocha@example.org`    | Church administrator, Ministry leader | Music, Preaching       | Church settings, Invitations, Services, Unified Schedule, notice board |
| `rafael-mendes`   | Rafael Mendes       | `rafael.mendes@example.org`   | Ministry leader                       | Sound & Media          | Positions, Drafts, Conflicts, publication, Monthly Schedule            |
| `camila-silva`    | Camila Silva        | `camila.silva@example.org`    | Ministry leader, Member               | Welcome, Music         | Welcome Schedules, overlapping Service Conflict across two Ministries  |
| `lucas-ferreira`  | Lucas Ferreira      | `lucas.ferreira@example.org`  | Member                                | Sound & Media          | Confirming Assignments, Unavailability, Swap, Handover                 |
| `sofia-almeida`   | Sofia Almeida       | `sofia.almeida@example.org`   | Member                                | Sound & Media, Welcome | Swap partner with Lucas, Response link                                 |
| `tiago-nunes`     | Tiago Nunes         | `tiago.nunes@example.org`     | Member                                | Sound & Media          | Accepting Lucas's Handover and replacing a declined Assignment         |
| `beatriz-lima`    | Beatriz Lima        | `beatriz.lima@example.org`    | Member                                | Music, Welcome         | Recurring weekday Unavailability, declining an Assignment              |
| `mateus-souza`    | Mateus Souza        | `mateus.souza@example.org`    | Member (minor, Guardian: Carla Souza) | Welcome                | Minor Guardian Consent and blank-line notice-board behavior            |
| `marcos-oliveira` | Pr. Marcos Oliveira | `marcos.oliveira@example.org` | Member (Guest, no Login)              | Preaching              | Guest scheduling without Church membership                             |

## Ministries and Positions

1. **Sound & Media** (`sound`, leader: Rafael Mendes): `Audio desk` (coverage 1), `Projection` (coverage 1).
2. **Welcome** (`welcome`, leader: Camila Silva): `Main entrance` (coverage 2), `Sanctuary ushers` (coverage 1).
3. **Music** (`music`, leader: Helena Rocha): `Piano` (coverage 1), `Praise team` (coverage 2).
4. **Preaching** (`preaching`, leader: Helena Rocha): implicit `General` Position (coverage 1).

## Services, Schedules, Conflicts, Unavailability, Swaps, and Handovers

- **Services:**
    - `sabbath-worship-first` — **Sabbath Divine Worship** (weekly Service series, Saturday `10:45–12:15`, Sound & Media,
      Welcome, Music, Preaching) — anchors the First Sabbath cross-role tutorial.
    - `sabbath-worship-next` — **Sabbath Divine Worship (Next Sabbath)** (next weekly occurrence, Saturday `10:45–12:15`,
      Sound & Media, Welcome, Music).
    - `vespers-special` — **Youth Vespers** (one-time Service, Friday `19:30–21:00`, Sound & Media, Music) — carries a
      Draft Schedule for Draft/review/publication guides.
- **Conflicts:**
    - `conflict-overlap-camila` — Camila Silva assigned to both Welcome and Music during `sabbath-worship-first`.
    - `conflict-unavailability-lucas` — Lucas Ferreira assigned to Sound & Media during `sabbath-worship-next`, which
      overlaps his declared family-trip Unavailability (`unavail-lucas-vacation`).
- **Unavailability:**
    - `unavail-lucas-vacation` — Date-range Unavailability covering `sabbath-worship-next`.
    - `unavail-beatriz-wednesday` — Recurring Wednesday Unavailability.
- **Swap vs. Handover:**
    - `swap-lucas-sofia` — **Swap**: Lucas trades Projection on `sabbath-worship-first` with Sofia's Projection on
      `sabbath-worship-next` (both scheduled in Sound & Media, no leader approval needed).
    - `handover-lucas-tiago` — **Handover**: Lucas passes Audio desk on `sabbath-worship-next` to Tiago Nunes (who serves
      in Sound & Media and is not already on that Position).

## Automated localized screenshot capture

For the assistant screens, first configure a local test model under the alias `central` on the isolated
capture Instance. Use a synthetic provider, pass conversation and tool checks and enable local-only processing
and the assistant. The seed enables Daniel for the fictional Church,
waits for its two knowledge sources to be indexed and asks one question that the published source answers. Keep real provider credentials out of captures.

Run the reproducible capture tool against a running internal Advenia Instance (with `RATE_LIMIT_ENABLED=false` for
local seeding, matching Advenia's own `tests/e2e/server.env`) seeded with locale-matched views of the canonical
fictional Church (`hope-central` for `en`, `esperanca-central` for `pt-BR`, and `esperanza-central` for `es-419`):

```bash
ADVENIA_BASE_URL=http://localhost:3000 \
ADVENIA_MAILPIT_URL=http://localhost:8025 \
ADVENIA_ADMIN_EMAIL=admin@example.com \
ADVENIA_ADMIN_PASSWORD=<password> \
npm run capture:screenshots -- --seed --out artifacts/captures
```

The script seeds the canonical Church per locale (including People, Ministries, Positions, Services, Schedules,
Assignment responses, Unavailability, Swaps, and Handovers) via Advenia's API, signs in as each representative persona
(`member`, `ministryLeader`, `churchAdministrator`, `instanceAdministrator`), captures `1440×900` desktop screenshots
in `en`, `pt-BR`, and `es-419`, and exits non-zero if any screen fails HTTP/console checks, misses a locale, or renders
an inaccessible control for the active persona.

### Close-ups and marks

Guides never hold coordinates. Each annotation names a `target`, and `src/lib/capture/marks.ts` says which elements that
target is on each screen. During the capture the script measures them, makes the page taller when one sits below the
first fold, and writes:

- `<screen>/<locale>.png`, the whole screen;
- `<screen>/<locale>-<target>.webp`, one close-up for each target at twice the size;
- `marks.json`, the position of every target.

The capture fails when a target no longer exists, so a product change shows up here and not as a mark on the wrong
place. To publish a capture, replace the contents of `public/images/guides` with the output folder. To mark something
new, add its target, capture again, and use the name in the guide in the three languages.

### 7Source showcase

Use a disposable Instance with the same settings as above. No assistant configuration is needed. Set
`ADVENIA_SOURCE_REVISION` to the commit used for the running build when it differs from the Docs release manifest.
With the same environment variables as above, run
`npm run capture:screenshots -- --showcase --isolate-locales --out artifacts/showcase`.
Isolation deletes and recreates the fictional Churches between languages. The browser renders the member home,
Services and Unified Schedule in both system color schemes, including a phone-sized detail of the schedule.
The output contains 24 PNG files and a verification manifest.

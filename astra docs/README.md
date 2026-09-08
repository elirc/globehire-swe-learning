# Astra engineering learning companion

Use GlobeHire to practise the work behind independent feature delivery and senior engineering judgment: explain an invariant, prove a failure, design a safe change, and communicate its limits.

**Start with [your first five sessions](foundations/00-start-here.md)** if you need help reading C# and writing tests. Then open [the learning studio](index.html) for a guided session, prediction checks with explanations, five growth stages, twenty evidence checkpoints, and your notebook. The library starts with four foundation guides so you can choose a manageable next step.

The studio works directly from disk without a running API, package installation, or network connection. Markdown links open source documents; use your editor's Markdown preview for formatted reading. It does not execute C# or automatically grade engineering ability.

## Start with one session

1. Read the first two sections of [C# in this repository](foundations/01-csharp-in-this-repo.md), with `Money.cs` open beside them. Name the method's inputs and predict a result.
2. Follow [your first test](foundations/02-debugging-and-first-test.md). Learn one assertion before the exception-testing exercise. Run a deliberately wrong expectation, explain the failure, and restore it.
3. Try a nearby case with the answer closed. Record which help you used and what you can now explain.
4. Use [HTTP and Git basics](foundations/03-http-git-and-feature-work.md) before a [feature ticket](curriculum/feature-tickets.md). Progress from guided steps to independent acceptance criteria.
5. Use the [assessment](curriculum/skills-assessment.md) and [roadmap](curriculum/roadmap.md) to choose the next gap. The advanced labs and capstones have prerequisites; move on when you can show their entry evidence.

The [setup guide](SETUP.md) covers the SDK and troubleshooting. The [upskilling review](UPSKILLING-REVIEW.md) explains the learning gaps found and corrected in this pass; the [original change report](CHANGE-REPORT.md) records the earlier implementation work.

## Foundation route

| Lesson | What to practise |
| --- | --- |
| [First five sessions](foundations/00-start-here.md) | Choose a small task, save a prediction, and stop at a concrete result |
| [Read C#](foundations/01-csharp-in-this-repo.md) | Variables, types, arguments, return values, branches, and exceptions through `Money` |
| [First test and debugging](foundations/02-debugging-and-first-test.md) | One assertion, AAA, a helpful failure, a regression, then an independent variation |
| [HTTP, Git, and feature work](foundations/03-http-git-and-feature-work.md) | Follow a request, understand storage, preserve changes, and explain a diff |

## Curriculum

| Read | What you will produce |
| --- | --- |
| [Course orientation](curriculum/README.md) | A workable study loop and an honest starting point |
| [Skills assessment](curriculum/skills-assessment.md) | Evidence for your current strengths and next gaps |
| [Roadmap](curriculum/roadmap.md) | A staged plan tied to the existing sprints and code |
| [Practice labs](curriculum/practice-labs.md) | Changes, counterexamples, and defended tradeoffs |
| [Graduated feature tickets](curriculum/feature-tickets.md) | Increasingly independent changes with acceptance examples and review criteria |
| [Data and SQL practice](curriculum/data-and-sql-practice.md) | Query reasoning and transaction concepts before a persistence capstone |
| [Capstone](curriculum/capstone.md) | A reviewed change with a delivery and operational plan |
| [Review and reflection](curriculum/review-and-reflection.md) | PR notes, review feedback, decisions, and a learning journal |

## Engineering notes

| Chapter | Core question |
| --- | --- |
| [Request tracing and boundaries](engineering/01-request-tracing-and-boundaries.md) | Where does a request become a business decision? |
| [Domain modeling and invariants](engineering/02-domain-modeling-and-invariants.md) | Which facts must remain true through every transition? |
| [Testing by risk](engineering/03-testing-by-risk.md) | What could be wrong even when the suite is green? |
| [Tenant and security boundaries](engineering/04-tenant-and-security-boundaries.md) | What proves the caller has authority over this resource? |
| [Concurrency and idempotency](engineering/05-concurrency-and-idempotency.md) | What happens when two requests overlap or one repeats? |
| [Persistence and delivery](engineering/06-persistence-and-delivery.md) | What survives a crash, and what must be retried? |
| [Observability and system design](engineering/07-observability-and-system-design.md) | How would you detect failure and justify the next investment? |

## Use the original course alongside these notes

The [original learner guide](../LEARNER-GUIDE.md), [fifteen-sprint map](../README.md#course-map), [test guide](../TESTREADME.md), and [architecture decisions](../docs/adr/ADR-0001-modular-monolith-and-explicit-boundaries.md) remain the code's starting context. Sprint documents contain both planned scope and delivered evidence; inspect the linked implementation before claiming a capability exists.

GlobeHire currently uses in-memory storage and has no real authentication. Advanced labs propose work such as durable persistence, authority checks, and delivery workers. Reading a proposed design or checking a studio milestone does not implement those features. Keep the [production-readiness assessment](../docs/quality/PRODUCTION-READINESS.md) beside your capstone plan.

## Your notes and progress

The studio keeps completed checkpoint IDs, your notebook, the selected session, and evidence/help records under the existing `globehire.learning-studio.v1` browser storage key. Current backups use schema version 2. Old version-1 notes and checks are accepted and preserved, with a reminder to attach evidence to previously checked items. Nothing is uploaded; the HTML, CSS, and JavaScript use no external resources.

- Use **Export progress & notes** to download a versioned JSON backup.
- Use **Import backup** to validate and restore it. Replacement requires confirmation; invalid files leave the session unchanged.
- Changing browser, profile, file path, or serving origin can create a separate storage location. Export before moving.
- If storage is unavailable or full, the studio keeps working for that session and explains that you need to export.
- Unreadable saved data is preserved until you explicitly import a replacement. If another tab changed saved data, the next edit pauses automatic saving; export your session before reloading. Use one active study tab to avoid conflicting edits.
- Checkpoints record practice evidence, not a certification or automatic assessment of job level.
- New checkmarks require an evidence note of at least twenty characters and a help label (guided, independent, or reviewed). This is a completeness check, not a quality score. Clearing evidence below that minimum unchecks the milestone; imported older checkmarks are preserved until you revisit them.
- Prediction questions provide hints, an explanation after an attempt, a source link, and a transfer exercise. They do not mark checkpoints complete. Add the session prompts to the notebook to preserve your reasoning; quiz selections themselves are not saved.

## Maintaining this companion

`index.html` provides the interface, `studio.css` the responsive styles, `practice.js` the guided sessions and prediction feedback, and `studio.js` the catalog and local state. Add a library entry when adding a new study document. Keep checkpoint IDs stable and retain version-1 import support. Recheck answers against source if a referenced business rule changes.

From the repository root, run the dependency-free documentation check with Python 3.9 or newer:

```powershell
python "astra docs/check-docs.py"
node --check "astra docs/studio.js"
node --check "astra docs/practice.js"
```

The checker verifies local Markdown/HTML destinations, the studio's resource paths, and duplicate checkpoint IDs. It does not validate external URLs or prove the instructional content is correct. For behavior changes, also verify search, reload persistence, export/import, keyboard access, and a narrow viewport in a browser.

An optional [browser regression script](verify-studio.cjs) covers these stateful flows using Playwright. Install its tooling outside the repository so the learning companion stays dependency-free:

```powershell
$studioTools = Join-Path $env:TEMP 'globehire-studio-check'
npm.cmd install --prefix $studioTools --no-save --ignore-scripts playwright
$env:NODE_PATH = Join-Path $studioTools 'node_modules'
node (Join-Path $studioTools 'node_modules/playwright/cli.js') install chromium
node "astra docs/verify-studio.cjs"
```

If using an existing compatible Chromium executable, set `GLOBEHIRE_CHROMIUM` to its full path instead of installing a browser. Optionally set `GLOBEHIRE_SCREENSHOT` to an output PNG path. Browser checks include malformed/future backups, rejected imports, storage denial, and protection from an already-saved change in another tab; they do not establish atomic coordination between simultaneous tabs.

# Upskilling review: beginner to independent engineer

> **Status note (2026-10-06):** frozen record of the learning-only pass (committed 2026-09-08), kept as written. Re-checked: `studio.js` defines five stages with twenty checkpoint IDs, and its catalog holds 28 listed resources plus 15 generated sprint entries (43). The `Multiply_ByTwo_ReturnsDoubleAmount` example is a test you write by following `foundations/02-debugging-and-first-test.md`; it is not in `tests/`. The SQLite run in the validation table is not reproducible from the repository alone, because no SQLite binary ships with it.

## Learner and scope

The learner clarified: **“I need help reading C# and writing basic tests.”** This pass is exclusively about improving learning. It changes the study experience, explanations, exercises, and progression. No application backend, domain behavior, package, or C# test implementation was changed in this pass.

The goal is a usable practice sequence: read code with support, write and diagnose a small test, deliver a bounded change independently, then reason about ambiguity, reliability, and team ownership. Reading the material or passing a small quiz does not establish a job level.

## What the review found and corrected

| Learning gap | Why it mattered for this learner | Improvement |
| --- | --- | --- |
| Entry assumed existing C# and test fluency | A forty-five-minute assessment already required concurrency reasoning | A beginner placement route and five short foundation sessions start with `Money.Of` and one assertion |
| “Trace a request” covered too much too soon | Syntax, HTTP, dependency boundaries, and replay semantics competed for attention | A guided single-method session comes before HTTP and architecture; later vocabulary is explicitly deferred |
| Labs were open-ended before the learner had a worked example | A novice could not tell whether a mistake was syntax, expectations, or implementation | Worked AAA example, expected test outcome, deliberate assertion failure, three-level hint ladder, and a nearby transfer task |
| The dashboard emphasized a large catalog and unchecked boxes | Reading and clicking could look like independent competence | Foundation collection first; one session plan; checkpoint evidence and assistance labels; prediction answers never check milestones |
| Feedback required a reviewer who might not be available | Solo study could reinforce unsupported answers | Reasoned answer notes, source references, corrective feedback, transfer tasks, and an explicit solo-review procedure |
| Capstone entry followed only two changes | Completion count did not establish prerequisites | Readiness gates and remediation determine when to attempt independent feature, failure, and capstone work |
| Durable-storage capstone skipped query fundamentals | A learner could adopt a database without understanding joins, NULL, or transaction boundaries | A data/SQL practice bridge before the persistence track |

## What to do first

Open [the studio](index.html), leave **Read C# · beginner** selected, and open its guided lesson. Read only the first two core C# sections for the first session. Trace the inputs, branches, and output of `Money.Of`; make a prediction before revealing feedback.

Next select **Write a basic test** and follow the one-assertion `Multiply_ByTwo_ReturnsDoubleAmount` example. Make the expected value wrong, explain the assertion failure, then restore it. Try a nearby variation without the answer. Record both the result and the help used.

Use [the first five sessions](foundations/00-start-here.md) to continue. If a step is difficult, repeat it with a smaller input or the next hint. The later chapters remain available without being prerequisites for the first test.

## Learning deliverables

- Four [foundation guides](README.md#foundation-route): first sessions, C# reading, debugging/basic tests, and HTTP/Git/change review.
- Revised [curriculum](curriculum/README.md), [assessment](curriculum/skills-assessment.md), [roadmap](curriculum/roadmap.md), [lab prerequisites](curriculum/practice-labs.md), [capstone gates](curriculum/capstone.md), and [review practices](curriculum/review-and-reflection.md).
- [Graduated feature tickets](curriculum/feature-tickets.md) that remove scaffolding as independent delivery improves, plus [data and SQL practice](curriculum/data-and-sql-practice.md) before persistence work.
- Four selectable session plans, five source-grounded prediction questions, corrective explanations, hints, and transfer exercises in the studio. Quiz choices are session-local; the notebook and evidence records preserve the learner's own reasoning.
- Five stages and twenty checkpoints, preserving all sixteen original checkpoint IDs. New checkmarks require a short evidence note and record whether the work was guided, independent, or reviewed. The twenty-character minimum is a completeness check, not a measure of quality.
- Forty-three searchable resources; the initial view shows only the four foundation guides.

## Progress and compatibility

Existing notes and version-1 backups remain usable. The browser storage key is unchanged; schema version 2 adds the selected session and per-checkpoint evidence/help records. Old checkmarks are retained and visibly identified when evidence is absent. Future or malformed data remains protected from automatic overwrite; stale-tab protection and export/import continue to work.

An evidence label is self-reported. “Independent” should mean a nearby problem was completed without copying the worked solution; “reviewed” should point to actual feedback and a response to it. Use the curriculum's remediation and transfer prompts when a label is not supported. The studio does not infer seniority from a score.

## Validation

| Check | Result |
| --- | --- |
| Local documentation and catalog links | Passed: 400 destinations across 25 Markdown files and the studio |
| Checkpoint compatibility | Passed: twenty unique IDs, including every original checkpoint ID |
| JavaScript syntax | Passed for `practice.js`, `studio.js`, and the browser verifier |
| Offline browser verification | Passed with exit 0: beginner defaults, hints/answer feedback, session selection, notebook prompt append, evidence requirement, assistance persistence, clearing evidence, version-1 local/import migration, version-2 backup restoration, invalid imports, stale tabs, unavailable storage, and preservation of corrupt/future data |
| Narrow layout | Passed at 390 pixels, including an open evidence editor; no horizontal overflow |
| Visual review | Inspected the rendered desktop studio with the foundation-first view and guided session |
| SQL exercise execution | Passed all seven SQL blocks and independent result, constraint, NULL, rollback, and transfer checks using SQLite 3.49.1 |
| Whitespace | `git diff --check` passed |

Two Astra subagents developed and reviewed the foundation lessons and curriculum progression. The primary agent reviewed their examples, integrated the learning experience, and verified browser behavior and the final SQL examples.

The backend's earlier 82-test result belongs to [the original report](CHANGE-REPORT.md); it is not claimed as a fresh test run for this learning-only pass. Browser checks establish the companion's behavior, not the learner's mastery. C# snippets and HTTP walkthroughs were reviewed against the source; their execution remains learner practice, not a new backend test result.

## How to evaluate whether this is helping

After the first five sessions, close the answer notes and write one nearby Money test. Explain its setup, operation, assertion, and what a failure would mean. If you need help, name the specific gap and repeat that piece with a fresh input.

After a feature ticket, ask whether another engineer could understand the behavior and reproduce your checks from the review note. Before moving to senior-scope practice, show sustained independent changes and evidence of handling ambiguity, tradeoffs, review feedback, and recovery. These are practice criteria; real seniority also requires responsibility and impact over time.

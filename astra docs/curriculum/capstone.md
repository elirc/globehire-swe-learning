# Capstones that demonstrate engineering ownership

Choose one track after completing the relevant [labs](practice-labs.md). A capstone is a bounded problem with a design, implementation, evidence, and review. Finishing every feature below is unnecessary. None of these proposed capabilities should be described as already shipped by the reference repository.

## Entry gate — later, after fundamentals and feature ownership

If your current challenge is reading C# or writing your first tests, start with [Stage 0](roadmap.md). These capstones are later projects. Completing two small changes or marking resources done is not sufficient preparation.

Before starting any track, supply: an independently completed [Ticket 3](feature-tickets.md) or comparable feature; an explained request flow and client boundary; appropriate tests for happy/rejected cases; a review and unassisted transfer exercise; Stage 3 retry/concurrency reasoning. Write a one-page brief and choose only one track.

| Track | Additional prerequisite evidence | If missing |
| --- | --- | --- |
| A: Durable slice | [SQL bridge gate](data-and-sql-practice.md); Labs 4–5; explain restart data loss | Practice a JOIN, constraint, and rollback on the tiny schema before installing an app provider |
| B: Business workflow | Labs 2–3 and 5; explain one legal/illegal state transition | Make one small domain change with unchanged-state evidence first |
| C: Integration | Lab 7; SQL transaction gate for any atomic/durable claim | Simulate one duplicate and explain the failure window before adding a worker |

A reviewer may challenge these prerequisites; a learner working alone can use the [solo review procedure](review-and-reflection.md) and record that limitation. Skill gates guide what to practice next; they do not certify seniority.

## Track A — Make one slice durable

**Problem:** a workforce plan disappears when the application restarts because [its adapter](../../src/GlobeHire.Infrastructure/WorkforcePlans/InMemoryWorkforcePlanRepository.cs) stores dictionaries in memory. Replace storage for workforce-plan creation and retrieval with a durable adapter while preserving the public behavior you explicitly choose to support.

**Scope:** workforce plans and their tenant/idempotency mapping only. Keep the other modules on their teaching adapters. State which country-policy data remains fixture data. Do not claim the entire platform is durable after one slice changes.

**Design questions:** What belongs in the same transaction? Which unique constraints prevent duplicate request keys within a client? How do stored money, dates, version, and policy provenance round-trip? What happens when a client retries after the write committed but the response was lost? How will a migration be applied, verified, and rolled back or repaired?

**Deliver in slices:** first write a shared repository contract test specification; next implement create/read against your chosen database; then add retry/concurrency cases; finally add migration and restart evidence. Keep database-specific types out of Domain and Application. Read the database's current official documentation when implementing provider-specific behavior rather than guessing its transaction semantics.

**Acceptance evidence:** existing representative API behavior still passes; another client cannot read the record; matching retries return one logical plan; concurrent creates with the same client/key produce one durable outcome; data survives a process restart; a failed transaction cannot leave the idempotency mapping inconsistent with the plan. Document the invalid/different-payload replay policy. Provide fresh-database setup and recovery instructions another developer can execute.

**Senior-level discussion:** explain whether the port is expressive enough for the durable implementation, what would change with multiple instances, which isolation guarantees you rely on, and which measured evidence supports them. Avoid attributing correctness to a local lock when the database is the shared authority.

## Track B — Complete one narrow business workflow

**Problem:** later modules contain useful domain examples but limited application orchestration. Choose one bounded workflow, such as draft payroll-period creation, adding a statement, and finalizing that period. Begin with [Payroll.cs](../../src/GlobeHire.Domain/Payroll/Payroll.cs) and inspect the [current API](../../src/GlobeHire.Api/Payroll/PayrollEndpoints.cs) before deciding what is missing.

**Scope:** fictional inputs and a single coherent workflow. Explicitly decide whether storage remains in-memory. Do not include real tax rules, bank transfers, all-country policy support, or employee self-service in this capstone.

**Design questions:** Who owns the tenant identifier? A `PayrollPeriod` currently carries an ID and dates but no client field; where will the tenant boundary live? What proves an employment belongs to the requested client? Which transitions require a version or idempotency key? What happens if two operators finalize or add statements concurrently? Which historical inputs must be retained to explain the amount later?

**Deliver in slices:** write three user-facing acceptance examples; add an application use case and narrow repository port; map a versioned HTTP contract; add state/concurrency protection; finish with reviewable failure behavior and documentation. Design the smallest vertical slice that a caller can actually exercise.

**Acceptance evidence:** same-client happy path is usable through the API; another client cannot read or mutate the period; duplicates do not silently add a second statement; finalized payroll rejects further additions; empty finalization is rejected; retry and concurrent-call semantics are explicit; errors preserve the relevant prior state. Preserve or intentionally version existing preview behavior. Explain whether the amounts reconcile by period, year, or neither under the chosen fictional rules.

**Senior-level discussion:** identify the authority for financial inputs, the audit trail needed to explain a past result, and the gap between a demonstrated workflow and a real payroll product. Show why your chosen boundaries reduce change cost for a concrete next requirement.

## Track C — Simulate a recoverable integration

**Problem:** [integration models](../../src/GlobeHire.Domain/Integrations/IntegrationModels.cs) define delivery identity and attempts, but the reference app has no durable outbox dispatch worker. Build a local simulation demonstrating recoverable at-least-once delivery for one fictional business event.

**Scope:** one event, one subscription, fake transport, and a receiver with explicit deduplication. You may use durable local storage if restart recovery is part of your claim. A purely in-memory simulation must label restart recovery as unimplemented.

**Design questions:** Which business state and event must commit together? How does a worker claim work? What happens if it dies while holding a claim? How does the receiver atomically couple deduplication with its side effect? What data lets an operator investigate or replay a failed delivery without creating a new logical event?

**Deliver in slices:** draw the crash timeline; create the fake sender and receiver; persist or explicitly simulate pending/acknowledged state; add timeout and duplicate scenarios; finish with an operator replay exercise. Keep HTTP signing and live network destinations outside scope unless separately designed and reviewed.

**Acceptance evidence:** a timeout after receiver processing causes a retry with stable event identity; receiver business effect occurs once in the demonstrated scenario; attempt count advances; exhausted retries are visible; replay is intentional and traceable. If claiming restart recovery, terminate and restart the process at a controlled failure point and show the result. If claiming an atomic outbox, demonstrate the actual storage transaction that binds the event to the business change.

**Senior-level discussion:** explain what “exactly once” would incorrectly imply here, how ordering requirements change the design, and what backlog metric would expose a stalled worker. Separate simulation evidence from claims about a real provider.

## Deliverables for any track

| Artifact | What makes it useful |
| --- | --- |
| One-page problem brief | User outcome, current behavior, bounded target, constraints, and explicit non-goals |
| Decision note | At least two viable options, chosen tradeoff, assumptions, and reversal trigger |
| Acceptance and failure matrix | Normal use, wrong client, repeat, concurrency, invalid state, and failure/recovery cases that apply |
| Small reviewable changes | Each step has a clear purpose and preserves a working baseline |
| Validation record | Exact commands, observed results, commit/environment, and unverified areas |
| Operating note | How to start, detect the chosen failure, recover, and verify recovery |
| Retrospective | One changed assumption, one review lesson, and one follow-up with an observable outcome |

## Capstone review rubric

Score each area 0–3 using the [assessment scale](skills-assessment.md): business correctness, boundary design, failure handling, evidence quality, and communication. A passing practice capstone has at least a 2 in every area and no unexplained tenant, money, or state-integrity failure in its claimed scope. This is a learning gate, not a professional certification.

A stronger ownership demonstration includes a real reviewer challenge, a resulting revision, and evidence that the revised design solved the problem. Architecture diagrams and a long feature list cannot substitute for that feedback loop.

If any area scores below 2, name the missing evidence and repair that slice before extending scope: incorrect business examples → return to a domain test; unclear boundary → trace one request; weak failure evidence → run one controlled counterexample; hard-to-reproduce work → rehearse the setup from the notes; weak communication → rewrite the problem and decision in plain language. Reassess the repaired area and complete a new transfer example. A solo review can support a practice gate, but record external collaboration as unverified until another person has actually reviewed the work.

## Package the work as portfolio evidence

Use a two-minute narrative: “The starting behavior was ___. The important constraint was ___. I considered ___ and chose ___ because ___. This failure experiment changed my design: ___. These checks demonstrate ___. These limits remain ___.” Link the diff, focused tests, decision, and recovery evidence. Use only fictional data and be explicit that this is an educational project.

Finish with a transfer exercise: apply the same reasoning to a second module without copying the first implementation wholesale. Explain which invariant stayed the same and which assumption did not transfer.

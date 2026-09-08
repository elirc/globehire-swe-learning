# Deliberate-practice labs

These are exercises to perform on your own branch. Existing behavior is identified explicitly; requested extensions are not claims about shipped capabilities. Estimate one to three focused sessions per lab, with additional time for the integration design exercises. Stop at the acceptance criteria before adding optional scope.

For every lab, save: prediction, smallest counterexample, relevant diff or design, validation command and result, and one unresolved limitation. Use the [review guide](review-and-reflection.md) when you finish. Do not run destructive historical reverts on your working branch to demonstrate a regression; make a small temporary mutation on an isolated practice branch and restore it afterward.

## Choose the lab that fits your prerequisites

Your first goal is reading C# and writing basic tests. Start with Lab 0 and [Ticket 1](feature-tickets.md); the later labs remain available when their prerequisites are demonstrated.

| Lab | Prerequisite | Next step if it is too difficult |
| --- | --- | --- |
| 0: Read and test | [Setup](../foundations/00-start-here.md) | [C# walkthrough](../foundations/01-csharp-in-this-repo.md) and [first-test lesson](../foundations/02-debugging-and-first-test.md) |
| 1: Request trace | Stage 1; basic HTTP for the single-create trace; Stage 2 for replay variations | Draw one method call before the entire request |
| 2–3: Money/date properties | Stage 1 tests and ability to predict individual boundary inputs | Test three hand-calculated cases before properties |
| 4: Idempotency | Stage 2 and Lab 1 complete | Characterize one sequential replay first |
| 5: Concurrency | Stage 2; explain read/check/write and expected versions | Draw two callers on paper; defer scheduler control |
| 6: Bulk outcomes | Stage 2 and collection/branch tracing | Trace two rows and the `seenKeys` set |
| 7: Integration failures | Stage 3; Lab 4; [SQL transaction bridge](data-and-sql-practice.md) | Simulate one event and one retry first |
| 8: Reliability | Stage 2; create/read through HTTP | Record one create/restart/read sequence before measuring a workload |

## Lab 0 — Read a small method and explain its test

**Focus:** C# and Arrange/Act/Assert. **Start:** [Money.cs](../../src/GlobeHire.Domain/Common/Money.cs), [MoneyTests.cs](../../tests/GlobeHire.Domain.Tests/Common/MoneyTests.cs), [first-test lesson](../foundations/02-debugging-and-first-test.md).

**Existing behavior:** `Money.Of` trims and uppercases its currency input and rounds its amount to two decimal places. `Divide` rejects a zero divisor with `money.divide_by_zero`.

**Task:** predict `Money.Of(12m, " usd ")`, then explain one existing test line by line. Write one additional test from Ticket 1. Use one concrete expected value instead of copying the calculation into the assertion. Run only the relevant test while iterating.

**Acceptance:** identify the input, branch and output; label Arrange/Act/Assert; run the test and read its result; explain which wrong implementation it would detect. A useful first test is five understandable lines. If it fails, record expected versus actual before editing anything.

**Hint:** `m` marks a decimal literal. `Assert.Equal(expected, actual)` compares the result with your prediction. An exception test asks for an error instead of a returned value; follow the worked lesson before writing that case.

**Transfer:** use a different amount/currency input without looking at the first test. Explain why the result changes or stays the same. Then complete the [Stage 0 gate](roadmap.md).

## Lab 1 — Trace and challenge one request

**Focus:** move beyond knowing which folders exist. **Start:** [endpoint](../../src/GlobeHire.Api/WorkforcePlans/WorkforcePlanEndpoints.cs), [handler](../../src/GlobeHire.Application/WorkforcePlans/CreateWorkforcePlan.cs), [adapter](../../src/GlobeHire.Infrastructure/WorkforcePlans/InMemoryWorkforcePlanRepository.cs), [API tests](../../tests/GlobeHire.Api.Tests/WorkforcePlans/WorkforcePlanApiTests.cs).

**Existing behavior:** workforce-plan creation requires an `Idempotency-Key`; a newly stored plan yields 201 and a replay yields 200. The handler constructs and validates a candidate before asking the repository to add or return the existing plan. Reads include the client boundary.

**Task:** Write a sequence diagram or short numbered trace for a new request, a repeated request, and a rejected request. For each step, name the data transformed and the layer that owns the decision. Predict what happens if the replay body differs, or becomes invalid, before running an experiment. This is a characterization lab: do not silently change the replay policy.

**Acceptance criteria:** demonstrate 201 then 200 for a valid repeated request; compare IDs and response data; characterize one changed-body replay and one invalid-body replay; explain why validation order matters. Add a regression only for an uncovered behavior you decide is a contract worth preserving. Record which outcomes are observed versus recommended.

**Hint:** Follow `AddOrGetAsync` and its request key, then walk backward to see which code runs before the lookup. “Idempotent” does not answer every question about a key reused with a different payload.

**Transfer:** Explain what would need to change to promise replay of the original result even after a country policy expires. Do not implement that promise yet.

## Lab 2 — Prove money conservation

**Focus:** properties and boundary inputs. **Start:** [MoneyAllocator](../../src/GlobeHire.Domain/Common/MoneyAllocator.cs), [Money](../../src/GlobeHire.Domain/Common/Money.cs), [allocator tests](../../tests/GlobeHire.Domain.Tests/Common/MoneyAllocatorTests.cs), [payroll calculation](../../src/GlobeHire.Domain/Payroll/Payroll.cs).

**Existing behavior:** the allocator divides a non-negative total into 1–10,000 parts using integer cents. Earlier parts receive the leftover cents. Payroll statements calculate period gross amounts separately; do not assume payroll already calls the allocator.

**Task:** Add a small deterministic collection of test inputs, or a fixed-seed generated test, for allocation. State the input domain you are testing. Separately compare annual pay split using repeated rounded division with allocation that conserves the annual amount; explain whether the product actually requires annual reconciliation before proposing an implementation.

**Acceptance criteria:** for supported inputs, assert the total is preserved, every part has the original currency, parts differ by at most one cent, repeated execution is deterministic, and result count equals requested parts. Include zero total, total smaller than parts, a one-part split, 0.05 across three parts, and invalid part counts. Investigate a very large valid `Money` amount: the allocator converts cents to `long`, so its numeric range deserves explicit treatment. If behavior is unsupported, document or propose a domain error rather than assuming all decimals fit.

**Hint:** Use an independent sum and bounds as the oracle. A test that reimplements the allocation loop can repeat the same mistake. The teaching model's currency precision assumptions also constrain the claim.

**Transfer:** Propose how stable recipient identity should affect who receives a leftover cent when input ordering changes. Explain the fairness or reproducibility tradeoff without adding a framework.

## Lab 3 — Make date boundaries unambiguous

**Focus:** effective time and historical truth. **Start:** [country policy](../../src/GlobeHire.Domain/WorkforcePlans/CountryEmploymentPolicy.cs), [selector](../../src/GlobeHire.Domain/WorkforcePlans/CountryPolicySelector.cs), [selector tests](../../tests/GlobeHire.Domain.Tests/WorkforcePlans/CountryPolicySelectorTests.cs), [policy concept](../../docs/concepts/effective-dated-policies.md).

**Existing behavior:** policy selection filters by country and applicability; zero matches and overlapping matches produce distinct domain errors. Effective date intervals use the policy's `AppliesOn` behavior; inspect it before drawing the timeline.

**Task:** Create two adjacent fictional policies and a table for the day before the first begins, its first day, the transition day, and the last covered day. Add a deliberate gap and overlap. Predict the selected policy or exact error in every case.

**Acceptance criteria:** prove boundary behavior for both adjacent intervals; prove country isolation and order independence; distinguish a missing policy from an overlapping configuration. Explain why sorting by latest start date is not a safe excuse to ignore overlap. Write a short answer to “If today's catalog changes, should an already-issued estimate change?” and identify the stored provenance needed for your answer.

**Hint:** Separate the date on which a rule applies from when the system learned about it. A retroactive correction is a new requirement, not merely a sorting tweak.

**Transfer:** Apply the same questions to [employment changes](../../src/GlobeHire.Domain/EmploymentLifecycle/EmploymentChange.cs): when is an approved change effective, and what date should a payroll run use?

## Lab 4 — Define a stronger idempotency contract

**Focus:** requirements and API compatibility. **Start:** Lab 1's trace, [repository port](../../src/GlobeHire.Application/WorkforcePlans/IWorkforcePlanRepository.cs), [handler tests](../../tests/GlobeHire.Application.Tests/WorkforcePlans/CreateWorkforcePlanHandlerTests.cs), [error mapping](../../src/GlobeHire.Api/Errors/ApiExceptionHandler.cs).

**Proposed change:** reject reuse of a tenant's idempotency key with a meaningfully different creation payload. First write the behavior policy: what counts as the same payload, when normalization happens, and how invalid replay bodies are handled. The current adapter returns the existing plan by key and does not compare the incoming payload.

**Acceptance criteria:** same client/key/equivalent body returns the original plan; same client/key/different body returns a documented stable error without replacing the original; different clients may use the same key independently; simultaneous matching requests create one result; simultaneous conflicting requests cannot commit inconsistent key/data entries. Add public API coverage for the chosen error mapping and preserve valid existing create/read flows. Document whether candidate validation still occurs before replay lookup.

**Hint:** A fingerprint is a representation of an equivalence policy. Hashing raw JSON can treat reordered properties as different or omit meaningful normalized values. For this bounded in-memory exercise, choose the simplest explicit comparison with a clear atomic boundary.

**Stretch:** Describe, without claiming you implemented it, how a durable uniqueness constraint and transaction would preserve the contract across multiple API instances.

## Lab 5 — Concurrency evidence that earns trust

**Focus:** interleavings, ownership, and failure atomicity. **Start:** [offer aggregate](../../src/GlobeHire.Domain/Offers/EmploymentOffer.cs), [offer adapter](../../src/GlobeHire.Infrastructure/Offers/InMemoryOfferRepository.cs), [race test](../../tests/GlobeHire.Application.Tests/Offers/OfferConcurrencyTests.cs).

**Existing behavior:** `MutateAsync` holds an in-process lock around lookup and the mutation delegate. The current test starts two approvals with the same expected version and asserts one conflict. It is useful evidence for the final state; task scheduling alone does not prove every dangerous interleaving was exercised.

**Task:** Draw a read/check/write timeline for an unsafe implementation. Create a controlled test double or test seam to expose that schedule without adding sleeps. Reuse the business counterexample against the real adapter. Audit whether a mutation can change state before throwing and whether `FindAsync` exposes a live mutable aggregate that can be changed outside the adapter's lock. Treat these as investigation questions, not predeclared defects.

**Acceptance criteria:** one competing command succeeds, the other reports `concurrency.version_mismatch`, exactly one approval is present, and the version advances once. Wrong-client mutation cannot affect the aggregate. A rejected mutation preserves the fields relevant to the rejection case you test. Document the limits of mutable object sharing and the fact that an in-process lock does not coordinate separate application processes.

**Hint:** Do not put a two-party barrier inside a lock held by only one writer; the test will deadlock. Coordinate callers before entry, or control an intentionally unsafe adapter's read/check/write seam. Test the invariant rather than depending on which role wins.

**Transfer:** Explain how a database update conditioned on tenant, ID, and expected version would communicate “one writer won,” and why mapping an arbitrary `Action<EmploymentOffer>` to persistence may need a redesigned port.

## Lab 6 — Turn bulk validation ambiguity into a decision

**Focus:** partial outcomes and input semantics. **Start:** [bulk validator](../../src/GlobeHire.Domain/BulkData/BulkImport.cs), [tests](../../tests/GlobeHire.Domain.Tests/BulkData/BulkImportTests.cs), [partial-failure note](../../docs/concepts/bulk-partial-failure.md).

**Existing behavior:** validation accepts 1–1,000 rows and returns per-row outcomes. External keys are trimmed for duplicate detection and compared with ordinal case sensitivity. A key enters `seenKeys` before country and compensation validation, so an invalid first row can reserve that key within the batch. Validation does not import durable records.

**Task:** Characterize a batch containing a bad first row, a later corrected row with the same key, a whitespace variant, and a case variant. Write the product decision: reject all duplicates, let the first occurrence reserve the key, or let the first valid row win. Choose one policy and either explain the current behavior or implement an intentional change.

**Acceptance criteria:** totals reconcile to outcome counts; one invalid row does not prevent outcomes for other rows; batch size boundaries are covered; key equality and first-row semantics are explicit. If changing behavior, preserve a stable row identity and error contract. Include an ordering example showing whether reordering the input can change outcomes and why that is acceptable or unacceptable.

**Hint:** Row validity and import success are different statuses. A future durable import will need another model for commit failures and retry identity; do not label today's valid rows “persisted.”

**Transfer:** Sketch a correction file containing only failed rows and explain how a later import distinguishes a retry from a new business record.

## Lab 7 — Design failure-aware webhook delivery

**Focus:** delivery identity and crash windows. **Start:** [integration model](../../src/GlobeHire.Domain/Integrations/IntegrationModels.cs), [tests](../../tests/GlobeHire.Domain.Tests/Integrations/IntegrationModelsTests.cs), [endpoint](../../src/GlobeHire.Api/Integrations/IntegrationEndpoints.cs), [outbox note](../../docs/concepts/outbox-and-webhooks.md).

**Existing behavior:** models support message identity, delivery identity, status, and retry attempts. Retry keeps delivery/message/subscription identities stable and increments the attempt. `SignatureInput` creates a string to sign; it does not itself compute or verify a cryptographic signature. The endpoint validates a subscription; it does not install a network delivery worker.

**Task:** Produce a design and small fake-transport simulation of a proposed delivery worker. Include failure before send, timeout after receiver processing, process crash after receiver success but before local acknowledgment, and restart. Keep the exercise on local fakes; no external webhook endpoints are needed.

**Acceptance criteria:** the same logical event is recognizable across retries; the receiver simulation deduplicates without applying the business effect twice; retry attempts are distinguishable; exhausted retries surface a recoverable state; your timeline admits that an ambiguous timeout can cause duplicate delivery. Explain what must be persisted atomically with a business change before calling this an atomic outbox. State which parts of the simulation would be lost on restart today.

**Hint:** “At least once” describes delivery attempts, not whether every downstream side effect happens once. Put the receiver's deduplication decision and business effect in the same proposed transaction, then examine the failure window.

**Transfer:** Explain why HTTPS syntax validation does not establish safe outbound destinations, and list the evidence a separate network-security review would need before enabling delivery.

## Lab 8 — Run an honest reliability drill

**Focus:** measurement and recovery. **Start:** [Program](../../src/GlobeHire.Api/Program.cs), [runbook](../../docs/operations/RUNBOOK.md), [incident drill](../../docs/operations/INCIDENT-DRILL.md), [readiness assessment](../../docs/quality/PRODUCTION-READINESS.md).

**Existing behavior:** liveness and readiness endpoints respond, readiness discloses non-durable in-memory storage, and middleware adds `X-Trace-Id`. These alone do not establish dashboards, alerting, or a service-level objective.

**Task:** Create a local scenario using fictional data: create a workforce plan, capture its ID, restart the app, and attempt retrieval. Explain the observed loss. Then measure a small repeatable workload and propose an appropriate user-visible reliability indicator. Label any target as an exercise assumption.

**Acceptance criteria:** record commit, environment, workload, sample count, elapsed time, status/error counts, and known measurement limits. Preserve timestamps and trace identifiers for a failed request where available. Write a incident note with impact, detection, timeline, mitigation, cause, and a verifiable follow-up. Explain what restart restores and what it cannot recover with volatile storage.

**Hint:** A successful `/health/live` response after restart says nothing about recovery of prior data. A latency number without workload and error rate is not enough evidence to compare implementations.

**Transfer:** Propose separate readiness and recovery checks for a future durable adapter. State the test that would verify a backup can actually be restored.

## Useful test commands

Run from the repository root with the SDK pinned by [global.json](../../global.json). Restore first if necessary. These commands are instructions for your lab, not a claim that they were executed when this workbook was authored.

```powershell
dotnet restore GlobeHire.slnx --locked-mode
dotnet test tests/GlobeHire.Domain.Tests/GlobeHire.Domain.Tests.csproj --configuration Release --filter "FullyQualifiedName~MoneyAllocatorTests"
dotnet test tests/GlobeHire.Application.Tests/GlobeHire.Application.Tests.csproj --configuration Release --filter "FullyQualifiedName~OfferConcurrencyTests"
dotnet test tests/GlobeHire.Api.Tests/GlobeHire.Api.Tests.csproj --configuration Release --filter "FullyQualifiedName~WorkforcePlanApiTests"
dotnet test GlobeHire.slnx --configuration Release
```

Run focused checks during iteration and the relevant full suites after a cross-layer change. If the required SDK or dependencies are unavailable, record the blocked command and continue design/read-only work; do not mark a runtime acceptance criterion as passed.

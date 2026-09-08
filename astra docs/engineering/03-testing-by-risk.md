# Spend test effort where a failure would matter

Estimated session: 60–120 minutes. Outcome: connect each important failure mode to a test at the boundary that can reveal it, and state what the test cannot prove.

## Start from consequences

“Add more tests” is not a strategy. Name a harmful outcome: another tenant reads a plan, a retry creates a duplicate, two stale approvals both commit, rounding loses money, or an API client cannot identify a rejected rule. Then identify the smallest environment that can produce that failure.

The repository contains four test projects with different responsibilities:

| Project | Existing example | What the example establishes |
| --- | --- | --- |
| Domain | [Money tests](../../tests/GlobeHire.Domain.Tests/Common/MoneyTests.cs) | Behavior of money operations in-process |
| Application | [Plan handler tests](../../tests/GlobeHire.Application.Tests/WorkforcePlans/CreateWorkforcePlanHandlerTests.cs) | Tenant-scoped replay and retrieval using an in-memory repository |
| API | [Plan API tests](../../tests/GlobeHire.Api.Tests/WorkforcePlans/WorkforcePlanApiTests.cs) | HTTP status, response mapping, ETag, replay, Problem Details, and health responses through a test host |
| Architecture | [Dependency tests](../../tests/GlobeHire.Architecture.Tests/DependencyDirectionTests.cs) | Selected compiled assembly reference constraints |

Those labels do not automatically establish database isolation, deployment correctness, authenticated access, or external delivery. The application suite uses real in-memory adapters. The API suite hosts the application with `WebApplicationFactory`; it does not stand up a production network or durable database.

## Work backward from a bug

Suppose someone replaces the atomic offer mutation with a read, domain call, and write. The failure is a lost concurrency check: two requests can observe the same version before either mutates it. [OfferConcurrencyTests](../../tests/GlobeHire.Application.Tests/Offers/OfferConcurrencyTests.cs) starts two repository mutations with expected version 1 and asserts one error, one approval, and version 2.

That regression is useful because its assertion targets the invariant. It does not claim that a `Task.Run` schedule exhausts every interleaving, that all repository implementations conform, or that a database transaction will behave the same. When adding another adapter, run the same behavioral contract against it and add adapter-specific race and failure tests.

For a deterministic reproducer of an unsafe implementation, you can use a barrier in test scaffolding to force both readers past the version read before permitting writes. Keep synchronization scaffolding out of production code unless the design actually needs that seam. The point is to expose a race, not to assert a particular scheduling accident.

## Build a risk matrix before adding cases

For a proposed durable plan repository:

| Risk | Observable assertion | Appropriate boundary |
| --- | --- | --- |
| Duplicate on simultaneous retry | One logical plan for one tenant and key | Real database integration test |
| Tenant key collision | Same key can be used independently by two tenants | Repository contract test |
| Cross-tenant read | Foreign tenant lookup returns no object | Repository test, plus authorized API test once identity exists |
| Commit succeeded, response lost | Retry resolves to the original result | Fault-injected application/integration scenario |
| Migration breaks existing data | Prior schema fixture upgrades with preserved rows | Migration integration test |
| Error shape changes | Stable status and business error code | API contract test |

A useful assertion checks a user-visible or invariant consequence. An assertion that a helper was invoked is appropriate only when that interaction itself is a required contract. Otherwise it can preserve implementation shape while allowing the behavior to break.

## Time and fixture design

The plan handler tests inject a fixed `IClock` and a queue of IDs. That makes “past date” and replay behavior inspectable. The API tests use a far-future date to avoid near-term wall-clock expiry. That is pragmatic, but a fixed application clock is usually clearer when testing boundary dates: the day before a policy begins, its first day, and its last applicable day.

Separate setup complexity from the assertion. A ready offer requires completion of hire-case tasks and submission for review. A named fixture builder can communicate that precondition. Avoid a universal builder that silently manufactures states the public workflow cannot reach; it can erase the rule under test.

## Practice and answer notes

**Exercise:** choose one proposed change from another chapter. List three failure modes, rank impact and likelihood, and write the cheapest test capable of detecting each. Include one deliberate non-goal, such as “does not establish real identity-provider behavior.”

**Question:** the architecture suite passes; can the payroll preview still bypass an application handler? **Answer note:** yes. The suite checks selected assembly references. It does not enforce that every endpoint uses an application handler or that all workflows have repository provenance.

**Question:** should every refactor receive new tests? **Answer note:** first run the relevant existing behavior tests. Add tests when the change exposes an untested risk or fixes a bug with a meaningful counterexample. Repeating the implementation in an assertion offers little confidence.

**Review checklist:** can the test fail for the intended bug; can it pass for an incorrect implementation; is its clock controlled where necessary; does it assert rejected-state preservation; and does its name describe behavior rather than a private method?

**Evidence of progress:** submit a short risk-to-test table with a change, then report actual command results and environment limitations. “Tests added” is weaker evidence than “this previously reproducible failure now rejects the stale update and preserves the first approval.”

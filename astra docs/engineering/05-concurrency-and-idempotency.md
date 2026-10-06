# Reason about retries and competing writers

Estimated session: 90–150 minutes. Outcome: distinguish request replay, version conflicts, atomic mutation, and durability by walking explicit failure timelines.

## Two different problems

Idempotency answers “what happens when the same logical request is sent again?” Optimistic concurrency answers “what happens when a request was based on an old version?” An application may need both for the same operation. A lock addresses interleaving within its protected scope; it does not by itself define replay behavior or retain data after restart.

Read [CreateWorkforcePlanHandler](../../src/GlobeHire.Application/WorkforcePlans/CreateWorkforcePlan.cs), [InMemoryWorkforcePlanRepository](../../src/GlobeHire.Infrastructure/WorkforcePlans/InMemoryWorkforcePlanRepository.cs), [OfferHandler](../../src/GlobeHire.Application/Offers/OfferUseCases.cs), and [InMemoryOfferRepository](../../src/GlobeHire.Infrastructure/Offers/InMemoryOfferRepository.cs).

## Plan replay: what the key actually means

The plan repository checks `(ClientId, IdempotencyKey)` under one lock and either returns the original plan or updates both its plan and request dictionaries. Within that repository instance, two concurrent valid candidates with the same tenant and key resolve to one stored plan. Different tenants may reuse the same key independently.

There is no persisted request fingerprint. A retry with a different valid salary and the same key returns the original plan. The repository is also process-local, so restart loses both the plan and its replay identity. Neither limitation is corrected by putting an `Idempotency-Key` header on a request.

The handler validates before checking the stored key. Timeline:

1. On Monday, a valid request is stored for a Tuesday start date.
2. The client loses the successful response.
3. On Wednesday, the client retries the same request and key.
4. Candidate construction rejects the now-past start date before `AddOrGetAsync` sees the key.

This is a reason to define replay semantics explicitly. A proposed improvement could look up an existing request before time-sensitive validation, while retaining an atomic insert-or-get for the race between concurrent first requests. If mismatched payloads must fail, persist a canonical fingerprint and define normalization rules. An early lookup alone is insufficient because both initial requests can observe absence.

## Offer mutation: protect the whole decision

`OfferHandler` passes a domain mutation into the repository. The adapter holds its lock across lookup, version check, and mutation. For two approvals both expecting version 1:

```text
Finance: acquire lock → see v1 → approve → increment to v2 → release
Legal:   acquire lock → see v2 → reject expected v1 → release
```

[OfferConcurrencyTests](../../tests/GlobeHire.Application.Tests/Offers/OfferConcurrencyTests.cs) checks that one mutation succeeds and one receives `concurrency.version_mismatch`. If you move the version check outside the protected mutation, both readers may see version 1 and the intended guarantee disappears.

Hire cases do not use this pattern. `ChangeHireCaseHandler` (`src/GlobeHire.Application/HireCases/HireCaseUseCases.cs`) calls `FindAsync`, which releases `InMemoryHireCaseRepository`'s lock on return, and then calls `CompleteTask` or `SubmitForReview` on the shared object with no lock held. Two task completions that both send `If-Match: "1"` can both pass `EnsureVersion` before either increments, and both tasks are recorded. This is the same defect that `docs/quality/FLAW-HARVEST.md` (row 4) repaired for offers in Sprint 14; it was never harvested for hire cases, and no test races two hire-case writers. Moving the mutation into a `MutateAsync`-style port and copying `OfferConcurrencyTests` would close it.

The `If-Match` value communicates the expected version at the API boundary. Inspect the current parser and tests for accepted syntax and invalid values. The repository's business-rule exception handling maps these failures through the app's error contract; do not assume a particular HTTP precondition status solely from the header name.

## The lock has a boundary

The adapter returns the mutable `EmploymentOffer` instance. After the lock is released, another request can mutate that object before the first response finishes mapping its fields. The existing mutation regression does not prove that every returned response is a snapshot of its own commit. `FindAsync` also returns that same object rather than an isolated copy.

Possible exercises include returning an immutable snapshot built inside the lock, returning a command result with the committed version, or designing persistence methods that reconstruct a detached result. Evaluate complexity against the actual product contract. Do not hold a process lock across slow external I/O to make serialization appear simple.

A process-local lock does not coordinate independent API replicas. A proposed database adapter must enforce the expected version during the write, for example with a conditional update keyed by tenant, ID, and expected version, followed by an affected-row check. This is design pseudocode, not a database implementation included here:

```sql
UPDATE Offers
SET Version = Version + 1, Status = @newStatus
WHERE ClientId = @clientId AND Id = @id AND Version = @expectedVersion;
-- Require exactly one changed row; persist related approval state atomically.
```

## Practice and answer notes

**Exercise 1:** create a replay matrix: same/different tenant, same/different key, same/different payload, before/after restart, and before/after business-date expiry. Record current behavior separately from desired behavior.

**Exercise 2:** design a response-snapshot test where a second mutation occurs after the first repository call returns but before its response is mapped. State the desired version and approval list before implementing a fix.

**Question:** should a stale approval be retried automatically with the latest version? **Answer note:** only if the operation can be safely re-evaluated under a documented policy. Blindly updating the expected version discards the client's original concurrency protection; the newer state may require a fresh decision.

**Question:** does a same-role duplicate always succeed? **Answer note:** no. `EmploymentOffer.Approve` checks version and status before its existing-role no-op branch. Trace branch order, not just the method name.

**Evidence of progress:** describe a race as a timeline with the exact shared state and atomic boundary. “Thread-safe” without that scope is not a sufficient review conclusion.

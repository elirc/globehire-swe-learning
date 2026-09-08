# Move from in-memory success to recoverable work

Estimated session: 90–150 minutes. Outcome: define a durable transaction, identify ambiguous delivery outcomes, and plan an incremental persistence change with recovery evidence.

## Inventory the current boundary

[Program.cs](../../src/GlobeHire.Api/Program.cs) registers in-memory repositories. Readiness explicitly returns `storage = "in-memory"` and `durable = false`. The stored plan, hire-case, offer, and employment examples teach application boundaries; they do not survive process restart.

[IntegrationModels](../../src/GlobeHire.Domain/Integrations/IntegrationModels.cs) defines `OutboxMessage`, `WebhookSubscription`, and `WebhookDelivery`. [IntegrationEndpoints](../../src/GlobeHire.Api/Integrations/IntegrationEndpoints.cs) exposes subscription validation. It does not persist subscriptions, enqueue domain events, run a worker, or send webhooks. A model named `OutboxMessage` is not an atomic outbox implementation.

This distinction is central to the existing [production-readiness assessment](../../docs/quality/PRODUCTION-READINESS.md). Treat the work below as proposed engineering practice.

## Start with the transaction's promise

Suppose contract issuance must eventually notify a customer's system. There are two changes: the offer becomes `ContractIssued`, and a notification becomes owed. If you commit the offer first and then enqueue separately, a crash between them loses the notification. If you enqueue first, a consumer may receive a notification for an offer transition that never committed.

A proposed transactional outbox stores the offer change and an event row in the same durable transaction. A separate worker delivers committed events. The important promise is “the state transition and obligation to notify are recorded together.” It does not promise that a recipient sees an event exactly once.

Sketch the minimum data model, then challenge it:

| Record | Necessary design questions |
| --- | --- |
| Offer and approvals | What constitutes one transaction? How is the expected version enforced? |
| Request identity | Is uniqueness scoped to tenant and operation? How are payload mismatch and retention handled? |
| Outbox event | Stable ID, tenant, aggregate reference, event schema version, occurrence time, minimal payload |
| Delivery state | Which event/subscription pair is being delivered? Who owns its lease? When is its next attempt? |
| Attempt history | What happened, when, and with which safe diagnostic metadata? |

These are candidate records, not schemas already checked into the repository. Keep personal data out of payloads unless the receiving contract requires it.

## Walk the ambiguous outcome

Timeline:

1. Worker claims an eligible event.
2. Receiver accepts and processes the HTTP request.
3. The connection closes before the worker receives a response.
4. Worker cannot know whether processing occurred.
5. Worker retries using the same stable logical identity.

The receiver needs deduplication for its side effects. A sender-side `Delivered` flag cannot remove ambiguity when the acknowledgement itself is lost. If the receiver writes an inbox marker and its local effect in separate transactions, it can recreate the same class of problem on the receiving side.

`WebhookDelivery.Retry` currently keeps the delivery ID, message ID, and subscription ID while incrementing `Attempt`; it only permits retry after a recorded failure. This is a useful identity model, but it does not implement claim leases, a scheduler, durable attempts, or receiver deduplication. `SignatureInput` constructs input text; it does not compute or verify a cryptographic signature.

## Recovery changes the design

A worker should recover when it dies after claiming work. A proposed lease needs an expiration policy, ownership token, and a way to prevent a stale worker from marking newer work complete. Retry delays, attempt limits, and an inspectable failed-work queue need product and operational decisions. A permanent malformed payload should not monopolize processing forever.

Ordering also requires a decision. Is it acceptable to receive `ContractIssued` before an earlier approval event? If not, define ordering per aggregate or subscription and the cost of blocking later events behind one failure. A global ordering guarantee can become an unnecessary bottleneck.

## Deliver persistence incrementally

For a first durable slice, choose workforce plans. Write repository contract tests around tenant-scoped find and insert-or-get. Add a schema with the required uniqueness constraint. Exercise simultaneous retries, process restart, and a commit whose response is lost. Preserve the existing response contract, then decide separately whether to introduce stricter request fingerprints.

Next define a migration and rollback plan. A rollback that restores old binaries may still be incompatible with a new schema. Prefer changes whose compatibility can be explained concretely: add a nullable column, deploy readers/writers, backfill, then enforce a constraint only after evidence supports it. This is a proposed sequence to adapt, not a migration policy already implemented here.

## Practice and answer notes

**Exercise:** draw four crash points around contract issuance and event delivery. For each, state durable state, possible receiver state, recovery action, and duplicate risk. Include “delivered but acknowledgement lost.”

**Question:** can a database replace dictionaries without changing the application contract? **Answer note:** method signatures can remain, but atomicity, cancellation, conflict mapping, object lifetime, migrations, and restart behavior need deliberate implementation and tests.

**Question:** why keep a stable message ID across retries? **Answer note:** it lets a receiver recognize repeated attempts at the same logical event. Generating a new logical ID for each retry makes deduplication harder; attempt identity and message identity serve different purposes.

**Evidence of progress:** show a recovery demonstration in addition to a happy-path request. A service that can save data but cannot explain interrupted work has not completed its reliability design.

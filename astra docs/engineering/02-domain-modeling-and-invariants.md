# Model rules that survive new entry points

Estimated session: 75–120 minutes. Outcome: distinguish a value object, an aggregate transition, and an application workflow; identify where invalid states can still enter.

## Values carry meaning

[Money](../../src/GlobeHire.Domain/Common/Money.cs) is a readonly record struct with a factory, an amount, and a currency. `Of` trims and uppercases a three-letter ASCII code and rounds to two decimal places using `AwayFromZero`. `Add` rejects different currencies. The code validates an ISO-style shape; it does not consult a currency registry. Two-decimal rounding is a teaching policy, not a complete model of every currency.

This is more useful than passing unrelated `decimal` and `string` parameters through every calculation. However, a struct has a default value: `default(Money)` bypasses the factory and leaves currency unset. A private constructor does not mean every possible value is validated. Investigate each public operation before promising that invalid instances are impossible.

The general review question is: “Which public construction and mutation paths exist?” Include factories, default structs, positional records, serialization, and exposed collections. For example, [OutboxMessage](../../src/GlobeHire.Domain/Integrations/IntegrationModels.cs) has a validating factory but also a public positional record constructor. Consumers can bypass `Create`. Treat the factory as a supported path, not an enforced universal boundary.

## Rounding is a business rule

Use [MoneyAllocator](../../src/GlobeHire.Domain/Common/MoneyAllocator.cs) for a worked example. Splitting 10.00 into three equal payments cannot produce three identical two-decimal amounts that sum to 10.00. The allocator converts to cents, divides, and gives one extra cent to early entries: 3.34, 3.33, 3.33.

Useful invariants are conservation of the total, the requested number of parts, matching currency, and a largest/smallest difference no greater than one cent. A sample assertion on the first allocation alone misses the purpose. Also inspect boundaries: the allocator rejects negatives and part counts outside 1–10,000; converting `total.Amount * 100` to a 64-bit integer has a finite range. That range deserves a documented input limit or explicit overflow policy if you extend the feature.

## Aggregates protect transitions

[EmploymentOffer](../../src/GlobeHire.Domain/Offers/EmploymentOffer.cs) has three states: `AwaitingApprovals`, `Approved`, and `ContractIssued`. Its transition methods combine expected-version checks, status checks, actor rules, and mutation.

Walk this sequence on paper:

| Action | Before | Result |
| --- | --- | --- |
| Create from a ready hire case | No offer | Awaiting approvals, version 1 |
| Finance approval by Alex, expected 1 | Awaiting, version 1 | One approval, version 2 |
| Legal approval by Alex, expected 2 | Awaiting, version 2 | Separation-of-duties exception; no second approval |
| Legal approval by Bea, expected 2 | Awaiting, version 2 | Approved, version 3 |
| Issue contract, expected 3 | Approved, version 3 | Contract issued, version 4 |

The same-role branch returns without changing the version, but it is reached only after expected-version and status checks. Therefore “approval is idempotent” is too broad. A duplicate with a stale version fails. A duplicate after the offer is fully approved also fails the status check.

`Approvals` is exposed as `IReadOnlyList`, backed by a mutable list. That limits operations through the declared interface; it does not make the aggregate an immutable snapshot. Read [the concurrency chapter](05-concurrency-and-idempotency.md) before using the object outside a protected mutation boundary.

## Time has more than one meaning

[WorkforcePlan.Create](../../src/GlobeHire.Domain/WorkforcePlans/WorkforcePlan.cs) receives both `today` and `now`. The proposed start date is business-calendar data; creation time is an instant normalized to UTC. [CountryPolicySelector](../../src/GlobeHire.Domain/WorkforcePlans/CountryPolicySelector.cs) chooses policies by the proposed date and rejects overlap instead of silently choosing the newest.

This separation makes tests deterministic and exposes policy decisions. A later feature may need a tenant-specific business timezone, a policy correction date, and a knowledge-at-the-time record. Those are proposed requirements, not existing guarantees. Do not replace them all with `DateTime.UtcNow` and assume the ambiguity disappears.

## Practice and answer notes

**Exercise 1:** write a rule table for a proposed `WithdrawOffer` operation: allowed states, actor evidence, expected version, contract consequences, and audit event. Include an attempt to withdraw twice. The first deliverable is the rule table and examples, not a method stub.

**Exercise 2:** add meaningful allocation cases in a branch: 0 across three parts, 0.01 across three parts, and totals that do not divide evenly. Assert conservation and spread. Explain what happens near the integer conversion limit before choosing a new boundary.

**Question:** why not validate actor authorization inside `EmploymentOffer.Approve` using HTTP claims? **Answer note:** the aggregate can enforce separation of duties using authoritative actor identity supplied by an outer boundary. HTTP identity verification belongs outside this transport-independent domain. Currently the API accepts actor identity from the request, so that authoritative boundary is missing.

**Question:** why reject overlapping policies instead of sorting and taking one? **Answer note:** sorting alone hides inconsistent policy configuration. The existing selector deliberately fails when more than one applies; a new precedence rule would be a business decision requiring examples and tests.

**Evidence of progress:** explain a rule with both a successful transition and its closest counterexample, including what state remains after rejection.

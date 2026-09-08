# Four practice tickets: from your first test to feature ownership

Start with Ticket 1. Later tickets deliberately remove scaffolding as your skills grow. They are proposed learner work, not changes already implemented in GlobeHire. Keep one ticket active and work on an ordinary practice branch after checking your existing diff. Use fictional data.

Each ticket has examples, constraints, hints, and an unassisted variation. A completed ticket means you can explain and verify the behavior; copying a solution or checking a dashboard box is not enough. See the [roadmap](roadmap.md) for entry gates.

## Ticket 1 — Write a regression test you understand

**Stage 0. Support: step-by-step.** First read [C# in this repository](../foundations/01-csharp-in-this-repo.md) and [your first test](../foundations/02-debugging-and-first-test.md).

**Request:** protect one simple `Money` behavior with an understandable test. Existing [MoneyTests.cs](../../tests/GlobeHire.Domain.Tests/Common/MoneyTests.cs) covers midpoint rounding, mixed-currency addition, and several invalid codes. [Money.cs](../../src/GlobeHire.Domain/Common/Money.cs) also contains normalization and division behavior to practice. Inspect current coverage before adding a duplicate.

| Input / operation | Expected result | What it teaches |
| --- | --- | --- |
| `Money.Of(12m, " usd ")` | Amount `12m`, currency `"USD"` | Parameters, normalization, property access |
| `Money.Of(12m, "USD").Divide(2m)` | Amount `6m`, currency `"USD"` | Calling one method on another result |
| `Money.Of(12m, "USD").Divide(0m)` | `BusinessRuleViolationException`, code `money.divide_by_zero` | A rejected input and an error assertion |

**First slice:** choose the first row only. Write your prediction, locate the normalization expression, then create a `[Fact]` with a behavior name. Arrange the input, call `Money.Of`, assert the expected property. Explain every line. Run the focused `MoneyTests` class using the command in the foundation lesson. Continue to division only after the first test makes sense.

**Constraints:** no production-code change is required for this characterization ticket. Do not copy `Trim().ToUpperInvariant()` into the assertion; use the concrete expected string. Keep the amounts simple until the call and assertion are familiar. If a behavior is already covered after another exercise, choose a nearby uncovered boundary rather than duplicating it.

**Review:** can you point to Arrange, Act, Assert; name the input and expected result; explain a realistic wrong implementation that would fail the test; and show the actual command/result? For an exception assertion, can you explain why no returned `Money` is expected?

**Hint 1:** `m` denotes a decimal literal. **Hint 2:** compare the returned object's `Currency` with `"USD"`. **Hint 3:** the existing mixed-currency test shows how `Assert.Throws` captures a domain exception. Use hints one at a time and record which you needed.

**Transfer, without the example:** choose another simple amount and a currency with surrounding spaces. Predict the result, write the test, and explain it without reading the first test. Next, predict a zero divisor before opening the implementation. If you cannot start independently, repeat the foundation lesson with that input.

## Ticket 2 — Add one bounded validation rule

**Stage 1. Support: files and examples. Prerequisite:** Stage 0 gate, including Ticket 1's transfer.

**Request:** prevent an oversized report cursor from being accepted. [ReportPageRequest.Create](../../src/GlobeHire.Domain/BulkData/BulkImport.cs) currently validates page size 1–200 and trims a nonblank cursor; it does not impose a cursor length limit. For this fictional requirement, allow at most **128 C# string characters after trimming**, preserving the current blank-to-null behavior. Reject a longer cursor with `report.cursor_invalid`. This limit is an exercise decision, not a protocol standard or byte-size security guarantee.

| Example | Expected behavior |
| --- | --- |
| Page size 25, cursor `null`, `""`, or spaces | `Cursor` is null |
| Page size 25, cursor `" next "` | `Cursor` is `"next"` |
| Page size 25, cursor with 128 ASCII `x` characters | Accepted |
| Page size 25, cursor with 129 ASCII `x` characters | Domain error `report.cursor_invalid` |
| Page size 0 or 201 with a valid cursor | Existing `report.page_size_invalid` error remains |
| Both invalid | Preserve page-size validation first |

**Work:** predict current behavior for 129 characters; add the missing rule test in [BulkImportTests.cs](../../tests/GlobeHire.Domain.Tests/BulkData/BulkImportTests.cs); implement the small rule; verify boundary and unchanged behavior. After completing [HTTP/Git foundations](../foundations/03-http-git-and-feature-work.md), inspect [the report endpoint](../../src/GlobeHire.Api/BulkData/BulkDataEndpoints.cs) and add a representative HTTP check for the chosen error. The existing [exception handler](../../src/GlobeHire.Api/Errors/ApiExceptionHandler.cs) maps domain errors to 422 with a `code` field; verify the behavior through the API when claiming it.

**Constraints:** the report still returns empty `items`; this task does not implement pagination or persist a cursor. Keep the existing page-size contract and avoid new dependencies. Explain the difference between C# string length and “user-visible characters” instead of claiming this exercise solves Unicode display length.

**Review:** new behavior test fails before the implementation and passes after it; boundary examples pass; the error code is exact; valid inputs remain unchanged; you can explain the diff and test level. If the domain test works but HTTP does not, trace the request/error mapping before changing the rule.

**Hint:** normalize once, then validate the normalized value. A null cursor has no length to reject. **Second hint:** test padded 128-character input to establish whether the requirement measures before or after trimming.

**Transfer, without file directions:** choose another existing string rule and write boundary tests without changing its requirement. Find its owner yourself; explain which part of Ticket 2's reasoning applies and which limit or normalization rule differs.

## Ticket 3 — Deliver a client workforce-plan summary

**Stage 2. Support: outcome and starting boundaries. Prerequisite:** Stage 1 gate and a traced create/read request.

**Request:** a fictional client wants to see how many saved workforce plans they have, broken down by country, including a total. Design an additive HTTP endpoint under the workforce-plan collection with a stable response shape. The current [repository port](../../src/GlobeHire.Application/WorkforcePlans/IWorkforcePlanRepository.cs) supports add-or-get and find, and [the adapter](../../src/GlobeHire.Infrastructure/WorkforcePlans/InMemoryWorkforcePlanRepository.cs) stores plans in memory. It does not implement a client summary today.

**Acceptance examples:** client A has two US plans and one GB plan; client B has one US plan. A's summary returns total 3 and country counts GB=1, US=2 in a documented stable order. B receives total 1. A new client receives total 0 with an empty breakdown. Replaying an existing creation key does not increase the count. Existing create/read behavior still works. A deliberately interleaved create/read returns a self-consistent summary whose total agrees with its breakdown under the consistency policy you document.

**Constraints:** scope every lookup to the requested client; document that a route client ID is not authentication. Do not sum compensation across currencies. Keep storage in memory, preserve existing contracts, and explain which lock/snapshot behavior gives your claimed consistency. Define the route so it coexists with `/{planId}` and test dispatch. Keep Domain free of HTTP and database-specific types.

**Your choices:** response fields, application use case, narrow port extension, grouping location, and appropriate tests. Write the acceptance examples before code. Deliver first an empty summary, then grouped values, then client isolation/replay/consistency checks. Inspect actual code instead of assuming a “reports” placeholder already reads stored plans.

**Review:** can a reviewer reproduce the endpoint using your instructions? Are zero data and client isolation tested at the relevant boundary? Does the response remain internally consistent under the stated mutation scenario? Can you explain why one layer owns grouping, what happens on restart, and why a more generic reporting framework is unnecessary for this requirement?

**Hint, after an attempt:** start from the existing workforce-plan GET path. Consider the smallest repository operation that can produce a client-bound consistent snapshot; exposing the backing dictionary is not required.

**Transfer:** specify and implement one different bounded read behavior in another module with acceptance examples, locating its boundaries yourself. Retain the tenant boundary; explain what data actually exists there and reduce scope if the module only has a preview endpoint.

## Ticket 4 — Resolve ambiguous retries

**Stage 3. Support: problem and review expectations. Prerequisite:** Stage 2 gate; complete Lab 1's replay investigation and the introduction to Labs 4–5 in [practice labs](practice-labs.md).

**Request:** two callers reuse the same client/idempotency key with different workforce-plan creation payloads. The current adapter returns the saved plan for that key without comparing payloads. Define and implement a policy that rejects a meaningfully different replay while preserving equivalent replays.

**Acceptance examples:** same client/key/equivalent normalized payload returns the original plan; changing a meaningful field yields a stable documented error and preserves the original; another client may use the same key independently; two matching simultaneous creations yield one logical outcome; two conflicting simultaneous creations cannot publish inconsistent key/plan state. State the behavior of an invalid replay body and prove the validation order you choose.

**Constraints:** retain the repository's bounded teaching scope. Explicitly identify every request field in the equivalence policy, including normalization and time-sensitive validation. Make compatibility consequences reviewable. Do not claim that an in-process lock proves durability or coordination across servers.

**Work:** produce the examples and a failing counterexample before selecting a representation. Decide scope, locate affected files, implement small slices, validate the chosen atomic boundary, and write a decision note with one rejected option. Use Lab 4 for deeper acceptance detail, not as a pasted solution.

**Review:** can you justify equivalence without equating it to “same JSON text”? Does the evidence distinguish a meaningful payload conflict from an invalid body? Does the original remain unchanged? Can another developer run your checks and understand the rollout/compatibility assumptions?

**Hint only if blocked:** compare the normalized creation intent, not unrelated generated IDs or timestamps. Trace the code that runs before `AddOrGetAsync`.

**Transfer:** design the same retry decision for a different operation without copying the implementation. Identify a changed assumption such as mutable state or a different identity boundary. Implement only the smallest demonstrable variant and explain why it differs.

## A rubric for every ticket

| Area | Ready to continue | Needs another attempt |
| --- | --- | --- |
| Understanding | Explain the relevant inputs, rule, and outputs without the solution | Explain one expression or example with the foundation lesson |
| Correctness | Demonstrate the ticket's valid, boundary, rejected cases | Reduce to the first failing acceptance example |
| Evidence | Exact command/result and a check that catches a plausible mistake | Verify test discovery, input, branch, and assertion |
| Scope and review | A focused diff with explained effects; feedback addressed | Remove unrelated changes and review the public behavior |
| Independence | Complete the nearby transfer with help recorded | Repeat a smaller variation after one hint |

Ticket 1's scope is a method and test; its review does not require architectural analysis. For later tickets, apply the same rubric to the wider claim. Use [solo review](review-and-reflection.md) if no peer is available. Do not average away an incorrect behavior with a strong explanation. The next ticket becomes appropriate when the current gate is demonstrated, including an unassisted variation.

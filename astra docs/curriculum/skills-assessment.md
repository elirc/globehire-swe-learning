# Assess engineering skills with evidence

Use this before starting and after every two substantial changes. These levels describe demonstrated behavior on this repository; they are not universal job titles. Seniority also depends on sustained impact, collaboration, and the scope of responsibility available to you.

## Score consistently

| Score | Meaning | Evidence required |
| --- | --- | --- |
| 0 | I cannot explain the mechanism yet | Name the missing concept and one question |
| 1 | I can explain it with the source or guidance | Trace a concrete example and identify an invariant |
| 2 | I can change it independently within a bounded scope | Working change, relevant regression, alternatives considered |
| 3 | I can handle ambiguity and help others operate or evolve it | Failure analysis, cross-boundary tradeoffs, review feedback, follow-up evidence |

Do not award a 2 because a tutorial solution passes. Do not award a 3 because you added more layers. When evidence is missing, mark it “unverified” and choose an exercise that supplies it. Separate **confidence** from **score**: high confidence with weak evidence is a useful warning signal.

## Start here: a beginner baseline

Your immediate goal is reading C# and writing basic tests. Spend 20–30 minutes on these tasks; stop at the first confusing step and use the linked lesson. This is diagnosis, not an exam. Leave advanced rows below unassessed for now.

1. Open [Money.cs](../../src/GlobeHire.Domain/Common/Money.cs). For `Money.Of(12m, " usd ")`, predict `Amount` and `Currency`. Point to the expressions that explain your prediction.
2. Find `Divide`. Explain the input, the `if` condition, and what happens for divisor `2` and divisor `0`. If the syntax is unfamiliar, use [C# in this repo](../foundations/01-csharp-in-this-repo.md).
3. Open [MoneyTests.cs](../../tests/GlobeHire.Domain.Tests/Common/MoneyTests.cs). In one `[Fact]`, identify Arrange, Act, and Assert. Say what realistic mistake its assertion would catch.
4. Following [first-test setup](../foundations/02-debugging-and-first-test.md), run one focused test. Record its actual pass/fail result. Write one new test for an uncovered simple input without a generated solution, then explain its expected value.
5. Select one next action: learn an expression, explain a failure, or write another test. Keep that action small enough for your next session.

| Foundation | Evidence for guided understanding (1) | Evidence for independent practice (2) | If missing |
| --- | --- | --- | --- |
| Read a method | Point to parameters, local value, condition, return | Predict an unfamiliar input and explain the executed branch | Trace one line at a time in the C# lesson |
| Read a test | Identify Arrange, Act, Assert | Explain which wrong behavior makes it fail | Use the first-test worked example |
| Write a basic test | Complete a test with a hint | Write a nearby case, choose expected output, and explain failure | Reduce to one method and one assertion |
| Debug a mismatch | Read expected versus actual | Identify the responsible branch with a small experiment | Record prediction and inspect values before editing |
| Make a bounded change | Find the rule with guidance | Translate an example into a test and a small explained diff | [Ticket 2](feature-tickets.md), after Stage 0 |

For these rows, score 0 when the idea is unfamiliar; use the overall 0–3 scale only when evidence supports it. You do not need a 3 in a foundation to move on. Pass the [Stage 0 gate](roadmap.md) before attempting cross-layer feature work.

## Later capability matrix — after Stage 1

| Capability and starting point | Evidence for 1 | Evidence for 2 | Evidence for 3 |
| --- | --- | --- | --- |
| Trace a request: [workforce endpoints](../../src/GlobeHire.Api/WorkforcePlans/WorkforcePlanEndpoints.cs), [create handler](../../src/GlobeHire.Application/WorkforcePlans/CreateWorkforcePlan.cs) | Name the contract, handler, business decision, and adapter | Add a bounded behavior without leaking transport types into Domain | Explain which boundary should change for a new consumer and reject unnecessary abstraction |
| Preserve invariants: [hire case](../../src/GlobeHire.Domain/HireCases/HireCase.cs), [tests](../../tests/GlobeHire.Domain.Tests/HireCases/HireCaseTests.cs) | Explain a legal and illegal transition | Extend a transition with rejection and unchanged-state tests | Resolve an ambiguous transition requirement with product-facing examples and migration implications |
| Money and dates: [allocator](../../src/GlobeHire.Domain/Common/MoneyAllocator.cs), [policy selector](../../src/GlobeHire.Domain/WorkforcePlans/CountryPolicySelector.cs) | Predict rounding and boundary behavior | Add counterexamples for conservation and effective-date boundaries | Explain precision/range constraints and historical reproducibility across policy changes |
| Tenant safety: [repository port](../../src/GlobeHire.Application/WorkforcePlans/IWorkforcePlanRepository.cs), [API tests](../../tests/GlobeHire.Api.Tests/WorkforcePlans/WorkforcePlanApiTests.cs) | Identify tenant scope in a lookup | Prove cross-client reads or retries cannot expose another client's result | Design trusted identity propagation and audit the boundary across all affected adapters |
| Concurrency: [offer adapter](../../src/GlobeHire.Infrastructure/Offers/InMemoryOfferRepository.cs), [race test](../../tests/GlobeHire.Application.Tests/Offers/OfferConcurrencyTests.cs) | Explain why checking a version alone is insufficient | Demonstrate two conflicting writers and preserved state | Explain database/multi-instance semantics and how fault injection would validate them |
| API evolution: [contracts](../../src/GlobeHire.Contracts/V1/WorkforcePlans/WorkforcePlanResponse.cs), [error handler](../../src/GlobeHire.Api/Errors/ApiExceptionHandler.cs) | Trace an error from domain code to HTTP | Change a contract with representative old-consumer checks | Plan compatibility, rollout, telemetry, and rollback with explicit assumptions |
| Reliable integration: [integration model](../../src/GlobeHire.Domain/Integrations/IntegrationModels.cs) | Distinguish message, delivery, and attempt identities | Preserve identity through a retry and explain duplicate handling | Design crash recovery and deduplication without claiming exactly-once network delivery |
| Testing and debugging: [test guide](../../TESTREADME.md) | Select the lowest useful test level | Reduce a defect to a discriminating regression | Challenge flaky evidence, define what is untested, and choose the next highest-value experiment |
| Operations and performance: [runbook](../../docs/operations/RUNBOOK.md), [Program](../../src/GlobeHire.Api/Program.cs) | Distinguish liveness from durable readiness | Diagnose a seeded failure with timestamps and trace IDs | Define workload, failure budget, rollback trigger, and recovery evidence before making an operational claim |
| Design and collaboration: [architecture ADR](../../docs/adr/ADR-0001-modular-monolith-and-explicit-boundaries.md) | Explain one explicit non-choice | Write a reviewable decision with at least two options | Incorporate disagreement, bound scope, and verify the outcome after change |

## Forty-five-minute feature-ownership diagnostic — after Stage 2

Do not use this as your first session. It assumes you can already read C#, write tests, and trace a request. Use it when selecting Stage 3 labs.

1. **10 minutes:** Trace workforce-plan creation from the endpoint to storage. Draw arrows and label what each layer knows. Include a rejected request.
2. **10 minutes:** Predict how allocating 0.05 across three parts behaves. Explain why separately rounding equal fractions is not the same problem as conserving the total. Inspect the implementation only after predicting.
3. **10 minutes:** Read the offer race test. Describe the interleaving that would break an unprotected read/check/write sequence and what the lock protects today.
4. **10 minutes:** Read `Program.cs` and the production-readiness assessment. List three capabilities present, three absent, and the evidence for each.
5. **5 minutes:** Pick the smallest gap that blocks your next independent change. Schedule a lab, not a vague topic such as “learn architecture.”

## Record template

```text
Date / branch / commit:
Capability:
Score before / confidence:
Evidence link and exact behavior demonstrated:
Counterexample or failure considered:
Help used:
Reviewer challenge:
What remains unverified:
Next transfer exercise:
Recheck date / score after:
```

Aim first for reliable 2s in the foundation rows, then request flow, bounded changes, and tests. Study tenant and concurrency boundaries when the roadmap introduces them. Deepen a few areas to 3 through decisions and follow-up evidence. Averaging scores hides gaps; assess each relevant gate separately.

## Turn a low score into the next exercise

| Evidence problem | Next action | Recheck |
| --- | --- | --- |
| Cannot explain a line | Name the confusing symbol and trace one concrete input | Different input, same method |
| Can follow the solution but cannot start | Hide it and write only Arrange and the expected result | Complete Act/Assert after one hint, then another case alone |
| Test passes for a wrong implementation | Confirm test discovery and inspect the branch/assertion | Show a relevant temporary defect makes the check fail |
| Can code but not explain the rule | Write valid, boundary, invalid examples in plain English | Explain why each expected result follows |
| Feature works only on the happy path | Choose one missing boundary from its acceptance examples | Reproduce it and add appropriate evidence |
| Need help again a week later | Reduce scope and repeat retrieval | New input or module without the worked solution |

Record “not yet demonstrated” when setup blocks execution. Treat resource completion, confidence, and independent skill as separate observations. If working alone, use the [structured solo review](review-and-reflection.md) and label it as such; peer availability is not a prerequisite for practice.

# Trace one change through the whole system

Estimated session: 60–90 minutes. Prerequisite: read a C# method and an HTTP request. Outcome: explain where a business decision belongs, then predict the files and tests a change needs before editing.

These notes describe the checked-in teaching implementation. Exercises are proposed work. A named architecture pattern is not evidence that every endpoint implements it.

## Follow a workforce-plan request

Start with these files, in order:

1. [API composition](../../src/GlobeHire.Api/Program.cs): registers services, middleware, and routes. Repository instances are singletons; application handlers are scoped.
2. [WorkforcePlanEndpoints](../../src/GlobeHire.Api/WorkforcePlans/WorkforcePlanEndpoints.cs): binds the route client, JSON body, and `Idempotency-Key`; builds a command.
3. [CreateWorkforcePlanHandler](../../src/GlobeHire.Application/WorkforcePlans/CreateWorkforcePlan.cs): parses value objects, obtains policies, selects the applicable policy, creates a plan, and calls the repository.
4. [WorkforcePlan](../../src/GlobeHire.Domain/WorkforcePlans/WorkforcePlan.cs): enforces title, key, date, and policy applicability rules and produces the quote.
5. [Repository port](../../src/GlobeHire.Application/WorkforcePlans/IWorkforcePlanRepository.cs) and [in-memory adapter](../../src/GlobeHire.Infrastructure/WorkforcePlans/InMemoryWorkforcePlanRepository.cs): combine tenant identity and request identity to insert or return an existing plan.
6. [Contract mapper](../../src/GlobeHire.Api/WorkforcePlans/WorkforcePlanContractMapper.cs): converts the domain object to the public response. The endpoint chooses `201` for creation or `200` for replay and sets an ETag.

Draw this sequence yourself before opening the next chapter:

```text
HTTP POST
  → request binding and required-header check
  → command / application orchestration
  → policy lookup and domain construction
  → atomic in-memory insert-or-get
  → response mapping, status, Location, ETag
```

The dependency direction differs from the execution direction. The application executes an infrastructure implementation through an interface, while its compiled project reference points toward Domain. That distinction is the useful part of dependency inversion: a storage change need not teach a business rule about database connections.

## A worked change: optional job description

Suppose a plan must accept an optional description of at most 2,000 characters. First settle behavior: is whitespace-only input absent? Is the description part of idempotency identity? Is it returned to clients? Can it contain markup, or is it plain text? Write those decisions before touching DTOs.

If this is durable plan data, the likely change crosses request contract, command, domain construction, response contract, mapper, and relevant tests. The domain should own the invariant if all valid plans must satisfy it. The endpoint owns HTTP representation. The handler passes data and coordinates dependencies. The repository stores the resulting plan; it should not invent a separate description rule.

An experienced engineer also notices the current replay policy: a reused key returns the original stored plan even if a newly supplied valid description differs. Adding a field can expose an old contract ambiguity. Decide whether to keep that behavior, reject mismatched requests, or version the API. Do not silently “fix” unrelated semantics inside a small feature.

## Compare a second slice

[PayrollEndpoints](../../src/GlobeHire.Api/Payroll/PayrollEndpoints.cs) invokes `PayrollStatement.Calculate` directly for a preview. It does not load an employment through a repository. This is a different implementation shape from saved plans. A preview can be useful without durable workflow state, but its route is not proof of employment provenance or tenant authorization.

Before extracting a common framework, name the repeated behavior and the differences. “Both are POST endpoints” is weak evidence for sharing an application abstraction. “Both need authenticated tenant ownership, stable problem codes, and persisted request identity” is a concrete requirement, if the product actually needs those capabilities.

## Failure tracing

Read [ApiExceptionHandler](../../src/GlobeHire.Api/Errors/ApiExceptionHandler.cs). It handles `BusinessRuleViolationException`, logs a rule code and trace ID, and writes `422` Problem Details with `code` and `traceId`. It returns `false` for other exception types. Do not describe every failure as a custom business response merely because exception middleware exists.

The plan handler constructs and validates a candidate before the repository checks replay identity. A retry can therefore fail validation before it discovers that the original request already succeeded. Trace both the successful path and this early-exit path.

## Practice and answer notes

**Exercise:** produce a one-page change map for adding a plan description. Include an input example, a rejected example, affected files, expected responses, and a replay decision. Do not implement until another person can predict the observable result.

**Question:** should Domain reference the API response contract? **Answer note:** existing [architecture tests](../../tests/GlobeHire.Architecture.Tests/DependencyDirectionTests.cs) enforce independent Domain and Contracts assemblies. Mapping at the API keeps transport representation from defining domain state.

**Question:** does a repository interface guarantee a future SQL implementation will preserve behavior? **Answer note:** no. The behavioral contract must include tenant scope, atomicity, duplicate handling, cancellation expectations, and returned-state semantics. An interface only gives method signatures.

**Evidence of progress:** a junior engineer can locate the handler. A mid-level engineer can deliver the change across its boundaries. A senior engineer can explain replay compatibility, rollout risks, and which assumptions the tests do not cover.

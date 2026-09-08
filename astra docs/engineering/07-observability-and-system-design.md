# Explain health, latency, and design tradeoffs with evidence

Estimated session: 90–150 minutes. Outcome: choose useful signals, investigate a slowdown, and write a design decision that includes limits and reversal criteria.

## Read the signals that actually exist

[Program.cs](../../src/GlobeHire.Api/Program.cs) adds an `X-Trace-Id` response header, a liveness response, and a readiness response that openly reports non-durable storage. [ApiExceptionHandler](../../src/GlobeHire.Api/Errors/ApiExceptionHandler.cs) logs rejected business-rule codes with a request trace ID and includes that ID in Problem Details.

These are useful starting points. A response trace identifier is not evidence of end-to-end distributed tracing. A readiness response with static in-memory metadata does not check a future database, worker backlog, or external dependency. The [API tests](../../tests/GlobeHire.Api.Tests/WorkforcePlans/WorkforcePlanApiTests.cs) assert the responses and header; they do not establish an operational telemetry backend.

## Investigate a concrete symptom

Scenario: users report that plan creation sometimes takes two seconds. First define the observation: which route, interval, request volume, client region, and percentile? An average can hide a slow minority. Separate successful creation, successful replay, validation rejection, and unexpected failure before combining their timing data.

Trace the code path. Plan creation parses values, lists in-memory policies, selects a policy, calculates a quote, enters a repository lock, and maps a response. There is currently no database call in that path. A diagnosis blaming “slow SQL” would contradict the implementation.

Potential local bottlenecks include lock contention, CPU, host resource pressure, logging overhead, and response serialization. Those are hypotheses to measure, not measured defects. Reproduce with a defined workload and compare time spent waiting versus executing before changing the design.

The plan repository has a single lock for its dictionaries, and the offer repository serializes mutations through its own lock. This gives simple local atomicity but can limit concurrency as work inside the lock grows. A per-aggregate lock can reduce unrelated contention while creating lifecycle and coordination complexity. A durable database introduces its own transaction and contention model; it does not make those decisions disappear.

## Design a small signal set

For a proposed operated plan service, define signals tied to decisions:

| Signal | Decision it supports | Avoid |
| --- | --- | --- |
| Request count and latency by route template and outcome | Detect regression, size workload | Raw plan IDs or entire URLs as labels |
| Business rejection count by stable rule code | Discover client misuse or policy-data issues | Treating every expected rejection as a server outage |
| Unexpected failure rate | Page for service faults | Mixing malformed client input into availability without an explicit definition |
| Repository operation time and lock wait | Identify storage or contention contribution | Assuming total request time proves which dependency is slow |
| Outbox age and eligible backlog, after implementation | Detect delayed delivery | Claiming delivery health from API liveness alone |

High-cardinality identifiers belong in controlled diagnostic context when needed, not automatically in metric labels. Payroll amounts, personal names, and raw request bodies also deserve deliberate handling. The existing narrow error log is a better starting point than indiscriminate payload logging.

## Set a target you can evaluate

An illustrative objective might be “99% of valid plan-create requests complete in under 500 ms over seven days at the agreed workload.” This is a proposed exercise target, not a measured service promise. Define whether replays count, where latency is measured, which outcomes are eligible, and what minimum traffic makes the measurement meaningful.

A load test should report request mix, concurrency or arrival rate, dataset size, machine resources, duration, error rate, and latency percentiles. Include warm-up decisions and avoid presenting a short local burst as capacity evidence for a different production environment. A useful conclusion names the observed bottleneck and the conditions of the observation.

## Write a design note before splitting services

Use GlobeHire to compare a modular monolith with a proposed payroll service extraction. The current [architecture decision](../../docs/adr/ADR-0001-modular-monolith-and-explicit-boundaries.md) gives context; inspect source to determine which boundaries actually exist.

A useful one-page decision contains:

1. Problem: a measurable pain, such as separate release ownership or a demonstrated capacity bottleneck.
2. Constraints: tenant boundaries, auditability, failure recovery, team size, and compatibility.
3. Options: retain the module, move expensive work to a background process, or extract a service.
4. Tradeoffs: deployment independence versus network failure modes, duplicated operational work, and cross-service consistency.
5. Evidence and decision: what was measured, what remains an assumption, and why the chosen option fits now.
6. Revisit trigger: a specific workload, ownership change, or failure pattern that would justify reconsideration.

Do not use “scalable” as the whole rationale. State which dimension must scale: request volume, tenant count, data size, engineering ownership, or release frequency. Different dimensions suggest different solutions.

## Practice and answer notes

**Exercise:** write an incident note for a spike in `concurrency.version_mismatch`. Include three hypotheses: stale browser state, legitimate competing operators, and an over-eager automatic retry loop. For each, name evidence that would distinguish it and a mitigation that does not silently overwrite newer decisions.

**Question:** should a business rejection page the on-call engineer? **Answer note:** not by default. A sudden systemic spike can indicate a real defect or policy-data issue, but the alert should reflect user impact and expected behavior. A single correctly rejected stale update is evidence of protection working.

**Question:** what does a green liveness endpoint establish? **Answer note:** that this endpoint responded successfully. It does not establish durable writes, authorized access, payroll correctness, or webhook delivery.

**Evidence of progress:** attach a reproducible measurement and an explicit limitation to a performance claim. For design work, give one reason your chosen option could later become the wrong choice.

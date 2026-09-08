# Review, debugging, and reflection practice

Independent implementation is only part of growth. Mid-level engineers make changes that teammates can review and maintain. Senior-level work also makes ambiguous decisions understandable, identifies risks early, and checks whether the change delivered its intended result. Use these prompts on small changes, then on a [capstone](capstone.md).

## Your first review: a method and a basic test

While learning C#, keep review to five questions: What input did I supply? Which branch runs? What should be returned or thrown? Which line of the test checks it? What realistic mistake would make that check fail? Use [the first-test lesson](../foundations/02-debugging-and-first-test.md) if Arrange/Act/Assert is unclear.

Write your prediction before running. If the result differs, point to the expression that explains the difference. Save the test command and the observed result. You do not need a design document for a first test. Use the broader prompts below after you begin changing behavior across files.

## Before coding: a six-line change brief

```text
User problem and concrete example:
Current behavior, with source evidence:
Desired behavior and acceptance examples:
Invariant that must remain true:
Likely affected boundaries:
Uncertainty to resolve first:
```

If you cannot describe the desired behavior without naming a framework, return to the problem. “Add a queue” is an implementation option. “A committed employment activation must eventually produce a retryable notification” describes an outcome and opens the transaction/recovery questions.

## A review sequence that prioritizes risk

1. **Read the problem and examples.** Can the reviewer tell what changes for a caller? Does the implementation match the stated scope?
2. **Follow the invariant.** Find the owner of the decision. Check what happens on rejection and whether partially changed state can escape.
3. **Challenge boundaries.** Follow client identity, input normalization, contract mapping, time, money, and externally supplied IDs through each affected layer.
4. **Challenge repetition and overlap.** Consider retry after an ambiguous response, two writers with the same version, and ordering changes. Use a timeline where prose becomes vague.
5. **Evaluate evidence.** Does a test fail for a realistic wrong implementation? Does the chosen test level actually exercise the boundary being claimed?
6. **Read the operational story.** Can a teammate run, diagnose, and recover the affected feature? Are unsupported capabilities labeled honestly?
7. **Then discuss maintainability.** Prefer names and abstractions that clarify a present decision. Do not make speculative generality the price of a small correct change.

For this repository, inspect [architecture tests](../../tests/GlobeHire.Architecture.Tests/DependencyDirectionTests.cs) when a dependency changes, and [the over-engineering review](../../OEReadMe.md) before adding infrastructure ceremony. Passing a dependency rule proves one structural constraint; it does not prove that every chosen boundary is useful.

## Write comments that another engineer can act on

Use **observation → consequence → request**. State whether the comment blocks the change or is an optional improvement.

> Blocking: the idempotency lookup uses only the request key. Two clients can send the same key, so this could return the other client's plan. Include the client in the identity and add a cross-client counterexample.

This is an example review comment for a hypothetical defect; the current workforce-plan adapter already uses a client-bound request key. Distinguish a counterexample you actually reproduced from a design concern you have not yet verified.

> Question: this changes the response field from optional to required. Which existing caller example shows that omission is safe, and how will an older consumer behave?

> Optional: the helper name hides that it selects an effective-dated policy. A more specific name would make the time dependency visible.

Do not write “this feels wrong” without a mechanism, or demand your preferred pattern when the current code satisfies the constraints. When receiving feedback, restate the concern and test it before defending the implementation.

## A debugging note that preserves reasoning

```text
Symptom and affected user behavior:
Smallest reproducible input or schedule:
Expected invariant:
Observed result:
Hypothesis:
Experiment that could disprove it:
Result and interpretation:
Root cause versus contributing factors:
Minimal fix:
Regression evidence:
Remaining uncertainty:
```

Keep one hypothesis per experiment. For example, if offer approvals behave inconsistently, distinguish a missing version check, a non-atomic check/mutation, and mutation through a shared reference outside the adapter. A green sequential test cannot distinguish all three. Use [the concurrency lab](practice-labs.md) to design evidence appropriate to the mechanism.

When a test fails, first identify whether the failure concerns production behavior, the test's assumptions, or the environment. Do not weaken the assertion just to restore green. When a test passes unexpectedly after you introduce the target defect on a practice branch, investigate whether the test actually reaches the risky path.

## Pull request description template

```text
Problem and resulting behavior
Before: [concrete caller scenario]
After: [concrete caller scenario]

Why this design
[Chosen tradeoff and one important alternative]

Validation
[Commands and observed outcomes; relevant failure cases]

Compatibility and operation
[Contract/storage impact, recovery approach if applicable]

Known limits
[Claims the evidence does not establish]
```

Scale the description to the change. A two-line invariant fix may need only a paragraph and a focused regression. A durable-storage change needs transaction, migration, restart, and rollback evidence. Avoid pasting every tool invocation when a concise result explains what the reviewer needs to know.

## A weekly learning review

Spend 20 minutes answering these with links rather than impressions:

- What can I now do independently that needed help last week?
- Which prediction was wrong, and what evidence corrected it?
- Which review comment improved behavior or reduced uncertainty?
- Which test or measurement was weaker than I first claimed?
- What assumption might fail when storage, concurrency, or scale changes?
- What single nearby problem will test transfer next week?

Update one or two rows of the [skills assessment](skills-assessment.md), including “unverified” where appropriate. Do not turn the review into a count of commits, lines, or hours. Those are activity measures; they say little about correctness or ownership.

## Pairing and solo alternatives

With a peer, alternate author and reviewer. The reviewer asks for a counterexample before suggesting code. Finish with a five-minute verbal explanation using only the problem and the diff.

Working alone, leave the change overnight and review it from the public API inward. Ask an AI for a bounded adversarial review, such as “Find an input or interleaving that violates the stated invariant; separate proven defects from speculation.” Verify every finding. Then explain the design without looking at the generated feedback and solve a variation independently.

### A solo gate you can actually run

1. Save the problem, your diff, exact checks/results, and help used. Close the worked solution.
2. On a later session, explain the behavior from memory. For a beginner test, use only the method and test; for a feature, use the public contract and diff.
3. Select one untested variation: boundary value, empty result, wrong client, or repeated request as appropriate to your stage. Predict it before running.
4. Check whether the evidence would catch a plausible mistake. If you temporarily introduce that mistake, use an isolated practice change and restore it immediately; do not revert unrelated work.
5. Record one defect or unclear assumption, repair it, and rerun the affected checks. If no issue is found, record the challenge and result instead of inventing feedback.
6. A week later, solve a nearby problem without the original solution. Record whether you needed help.

Label this “solo review”; AI feedback is assistance, not independent human feedback. You can continue the practice curriculum alone. Team collaboration and real stakeholder impact remain unverified until experienced with people.

## A decision note for uncertain choices

```text
Decision / date / status:
Problem and constraints:
Option A and its cost:
Option B and its cost:
Chosen option and reason:
Assumptions we have not verified:
Evidence that would change the decision:
How to reverse or migrate:
Follow-up owner and observable check:
```

An honest decision can be provisional. For example, keeping in-memory storage is appropriate for a bounded domain exercise; it becomes insufficient when the acceptance criterion requires data to survive restart. State the changing requirement instead of treating a technology as inherently junior or senior.

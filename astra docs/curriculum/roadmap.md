# Progress from reading a method to owning a feature

Begin at Stage 0 because your current priority is **reading C# and writing basic tests**. These stages describe practice scope, not promotion deadlines. Skip a stage only by producing its evidence on an unfamiliar example. A checklist completion or a copied solution does not pass a gate.

## Stage 0 — Read C# and write a basic test

**Prerequisite:** none beyond access to the repository. **Work:** [setup](../foundations/00-start-here.md), [C# walkthrough](../foundations/01-csharp-in-this-repo.md), [first test and debugging](../foundations/02-debugging-and-first-test.md), then Ticket 1 in [feature tickets](feature-tickets.md).

Stay with one small method. Identify its inputs, local variables, condition, returned value, and error path. Write your predicted output on paper. Run the example, then explain any difference in your own words. In a test, label setup as Arrange, the method call as Act, and the comparison as Assert. Write an additional case without pasting the first test unchanged.

**Exit evidence:** run one focused test; explain its Arrange/Act/Assert; predict an unseen input correctly; add a test that detects a specified wrong behavior; explain the failure message and how to navigate to the relevant line. Explain `null`, a branch, a return value, and an exception using that method. You may look up syntax; do not use an answer generator to write the gate solution.

**If stuck:** return to a single branch in `Money.Of` or `Money.Divide`. Change only the input, write the expected output, and run it. Ask for a line-by-line explanation of the confusing expression. Do not introduce HTTP or concurrency until you can explain the small method and its test.

## Stage 1 — Make a small safe change

**Prerequisite:** Stage 0 evidence. **Work:** Ticket 2, [HTTP/Git foundations](../foundations/03-http-git-and-feature-work.md), and only the basic request trace in Lab 0/early Lab 1 of [practice labs](practice-labs.md).

Translate one requirement into examples before editing. Find the method owning the rule, write the missing behavior test, make the smallest change, and inspect the diff. Distinguish a domain rule test from an HTTP contract test. Trace one valid request only after the method-level behavior is clear. Introduce invalid input and errors next; defer retry internals.

**Exit evidence:** a bounded change with valid, boundary, and rejected examples; no accidental change to existing valid behavior; an explained diff; a focused test that would fail without the new behavior; relevant tests passing; a short note that another reader can follow. Complete one nearby variation without following the original steps.

**If stuck:** if the error is unclear, reproduce it in a direct method test. If many files seem involved, draw just caller → method → returned result. If tests pass unexpectedly, verify the test runs and actually reaches the changed branch.

## Stage 2 — Own a feature across layers

**Prerequisite:** Stage 1 plus ability to trace request/handler/repository/response. **Work:** Ticket 3; Lab 1's complete characterization; Labs 2 and 3 as needed for money/date behavior.

Write acceptance examples and identify the smallest useful response before implementation. Include no data, wrong client, invalid input, and compatibility. Choose which assertions belong at each layer. Deliver the feature as small coherent changes. Introduce the words invariant (a rule always preserved), contract (what a caller can rely on), and adapter (implementation of an external boundary) through the actual code you change.

**Exit evidence:** an independent feature that a caller can use; focused tests plus API evidence for changed wiring; documented client boundary; review feedback addressed; explanation of one rejected design option. A reader can run it from your notes. Repeat the reasoning in another module without copying the first implementation. This is practice toward mid-level feature ownership.

**If stuck:** reduce the feature to one acceptance example and trace its data. Return to Stage 1 for any method whose input/output you cannot predict. A design diagram does not replace a working slice.

## Stage 3 — Reason about data, repetition, and failures

**Prerequisite:** Stage 2. **Work:** [data and SQL bridge](data-and-sql-practice.md); Ticket 4 and Labs 4–5; select Labs 6–8 for your chosen capstone.

Draw the order of events when two callers act or a response is lost. Identify which state must change together and which guarantee exists only in one process. Use controlled failure scenarios rather than hoping scheduling exposes a race. Distinguish an in-memory exercise from persistence and multi-process evidence.

**Exit evidence:** the SQL bridge gate; explained tenant/idempotency boundary; a repeat or concurrency counterexample with trustworthy checks; explicit remaining limitations; an independent variation. For an integration capstone also complete Lab 7; for operational claims complete Lab 8.

**If stuck:** practice the read/check/write sequence with two callers on paper. If joins or transactions are unclear, finish the small fictional SQL exercises before adding a database to the app. Avoid solving an unclear guarantee by adding a framework.

## Stage 4 — Exercise technical ownership

**Prerequisite:** Stage 3 and the selected [capstone entry gate](capstone.md). Choose one capstone, scope it to one outcome, and agree how to verify that outcome. Record assumptions, alternatives, failure cases, recovery, and follow-up. Make a small working slice before widening scope.

**Exit evidence:** reviewer or structured solo review can reproduce the behavior; one challenged assumption led to a verified revision; recovery matches the claim; another-module transfer task is complete. Practice explaining and teaching the decision. Sustained collaboration, prioritization, and impact in a real team remain part of senior growth; finishing this repository alone cannot establish those.

**If stuck:** narrow the capstone to the riskiest assumption and test it. Return to the specific prerequisite rather than restarting the entire curriculum.

## A sustainable weekly rhythm

Use two learning sessions plus a short review when possible: first understand and attempt, then finish one slice, then retrieve the explanation without notes. With less time, split one example over several sessions. Recheck the relevant [assessment rows](skills-assessment.md) after each gate. One week later, do an unseen variation; if it needs the solution, mark the skill “needs practice” and repeat at smaller scope.

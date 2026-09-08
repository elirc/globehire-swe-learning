# Start here: your first five sessions

You do not need to understand the whole application to begin. Your first goal is to explain one small behavior, check it with a test, and make one change that another developer can review. GlobeHire is the practice codebase; learning to reason about software is the outcome.

**Prerequisites:** a text editor and a terminal. No previous C#, HTTP, or architecture knowledge is assumed. Run commands from the repository root, the folder containing `GlobeHire.slnx`. Setup requires the repository's .NET SDK; reading and predictions can continue while a setup problem is being resolved.

## Choose your starting point by doing

Spend at most ten minutes on these prompts without looking up an answer:

1. What do the `10.125m` and `"usd"` arguments mean in `Money.Of(10.125m, "usd")`? Where would you find the returned value?
2. Find the existing test for this call. Predict both its asserted values and explain why.
3. Explain how a failing assertion differs from a compiler error.
4. Describe what a successful HTTP POST returns and where this app keeps the created object.
5. Show a diff of one file without discarding another person's edits.

| What you can demonstrate | Start with |
| --- | --- |
| Syntax and files are unfamiliar | Session 1, then all five sessions |
| You can read simple functions but cannot independently explain a test failure | Session 2, then sessions 3–5 |
| You can write a focused test but HTTP or Git is unfamiliar | Session 4, then session 5 |
| You can do all five and show examples | Try the independent exercise in [debugging and your first test](02-debugging-and-first-test.md), then use the [skills assessment](../curriculum/skills-assessment.md) |

Knowing a term is different from being able to use it. If your explanation depends on copying an answer, use the earlier starting point. These are placement prompts, not an exam or a job-level certification.

## Keep a five-line learning record

Use the studio notebook or a personal Markdown file. Write your prediction **before** running a command; do not edit it to match the result afterward.

```text
Question: What behavior am I checking?
Prediction: What do I expect, and why?
Evidence: Command + outcome, or exact source method + observed values.
Explanation: Why did that happen? What does this check not prove?
Next attempt: What can I now try with less help?
```

An error is evidence. Capture the first useful error and your next hypothesis instead of repeatedly rerunning the same command. A session counts as practice when you can explain something new; reading a page alone is not proof of skill.

## Session 1 — Find and run one test (20–30 minutes)

1. Open [SETUP](../SETUP.md). Follow the SDK check and locked restore instructions; keep your notes about any setup issue.
2. Open [MoneyTests.cs](../../tests/GlobeHire.Domain.Tests/Common/MoneyTests.cs) and locate `Of_RoundsMidpointsAwayFromZero`.
3. Predict the amount and currency. You may consult [C# in this repository](01-csharp-in-this-repo.md) to read the syntax.
4. Run only that test:

   ```powershell
   dotnet test tests/GlobeHire.Domain.Tests --filter FullyQualifiedName~Of_RoundsMidpointsAwayFromZero
   ```

5. Read [Money.cs](../../src/GlobeHire.Domain/Common/Money.cs). Point to the normalization and rounding expressions that explain the result.

**Stop condition:** the named test was discovered and passed, and you can explain `10.13m` and `"USD"` in your own words. A run with zero matching tests is not success. If setup consumes the session, record the exact blocker and continue next time; do not alter SDK or package versions to hide it.

## Session 2 — Predict a function (20–30 minutes)

Work through the `Money` examples in [C# in this repository](01-csharp-in-this-repo.md). Sketch inputs → validation → calculation → result. Predict `Money.Of(-10.125m, " usd ")`, `Money.Of(10m, null)`, and adding two different currencies.

Check your predictions against the code and the folded answer notes. Say which prediction you checked by reading and which you actually executed. Explain why a value may be missing (`null`) and why an exception interrupts the normal return path.

**Stop condition:** you can annotate the factory and one instance method without needing a glossary for every token. You can name one invalid input and the specific error code it produces. If this is hard, repeat with different values before reading architecture material.

## Session 3 — Write and diagnose a small test (30–45 minutes)

Follow [debugging and your first test](02-debugging-and-first-test.md). Add the divide-by-zero test in your practice work, briefly make its expected code wrong, observe an assertion failure, and correct that expectation. Then perform the independent transfer exercise.

**Stop condition:** you have a passing test, a recorded intentional assertion failure, and an explanation of what defect the test would catch. You can distinguish deliberately breaking a test from discovering a product defect. Use the documented optional mutation exercise only after inspecting existing edits.

## Session 4 — Follow a request (30–45 minutes)

Follow the HTTP exercise in [HTTP, Git, and feature work](03-http-git-and-feature-work.md). Start the API, check readiness, create a workforce plan, retrieve it, and map the response to the endpoint and handler source.

**Stop condition:** record the POST and GET status codes, generated ID, and storage limitation. Draw a five-box path from HTTP request to repository and back. Explain why the HTML learning studio and the .NET API can run independently.

## Session 5 — Make a reviewable change (30–45 minutes)

Complete the Git and feature exercise in [HTTP, Git, and feature work](03-http-git-and-feature-work.md). Add one focused test for whitespace around a currency code, or choose an equally small behavior after checking existing coverage. State the expected behavior before editing. Show the resulting diff and write a short review note.

**Stop condition:** a reviewer can see exactly what you changed, the behavior your test protects, its verification command, and any unrelated existing modifications you preserved. You can explain the test without reading the solution notes.

## Before moving into larger work

On another day, repeat one small exercise with the instructions closed. If you need hints, record which ones and retry that part. Then move to [request tracing](../engineering/01-request-tracing-and-boundaries.md) and the [roadmap](../curriculum/roadmap.md).

Progress toward independent engineering by demonstrating increasingly difficult work: explain a rule, fix a bounded issue, deliver a feature across layers, then defend a design and operate it under failure. Larger scope requires practice and feedback over time. Completing this material does not by itself establish mid-level or senior readiness.

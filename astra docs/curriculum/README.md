# Learn to read C#, write tests, and own engineering changes

Start with **reading C# and writing one basic test**. You do not need to understand architecture, concurrency, or every folder first. GlobeHire is the practice codebase; the goal is to become increasingly independent at understanding and changing software.

## Your next session

1. Open [Start here](../foundations/00-start-here.md) to get the project and one test running.
2. Read [C# in this repository](../foundations/01-csharp-in-this-repo.md). Predict the input, branch taken, and return value of one small method before running it.
3. Follow [debugging and your first test](../foundations/02-debugging-and-first-test.md). Identify Arrange, Act, and Assert, then write one nearby test yourself.
4. Save three sentences: “I expected ___. I observed ___. I can explain ___.” Include the exact test command and result.

If this is difficult, repeat the small exercise with another input. Reading an advanced note is not the next step. If it is already easy, demonstrate the [Stage 0 gate](roadmap.md) and move to a bounded change.

## The route

| Stage | What you practice | Start here | Evidence to move on |
| --- | --- | --- | --- |
| 0: Read and test | C# values, branches, methods, errors, and a basic test | [Foundations](../foundations/00-start-here.md) | Predict a new input; write and explain a test without copying |
| 1: Make a small safe change | A requirement, a regression, a small diff | [Tickets 1 and 2](feature-tickets.md) | Valid/boundary/invalid behavior and a reviewed change |
| 2: Own a feature | HTTP, application flow, tenant scope, compatibility | [HTTP and Git](../foundations/03-http-git-and-feature-work.md), then Ticket 3 | An independently delivered feature with failure evidence |
| 3: Handle failures and data | SQL, retries, concurrent calls, diagnosis | [Data and SQL](data-and-sql-practice.md), then gated labs | Explain and reproduce a relevant failure; solve a variation |
| 4: Exercise wider ownership | Scope, tradeoffs, delivery, operation, feedback | [One capstone](capstone.md) after its prerequisites | A reviewable decision, verified outcome, and follow-up |

The [roadmap](roadmap.md) gives prerequisites and recovery steps. The [assessment](skills-assessment.md) records demonstrated ability. The [review guide](review-and-reflection.md) works with a peer or alone. You may read ahead, but a resource checkbox records activity; it does not establish mastery or a job level. A capstone becomes appropriate after its skill gates, not after a fixed number of changes.

## Use short practice loops

Allow 20 minutes to predict and run one example, 45–60 minutes to write and inspect a test, or 90 minutes for one acceptance criterion. Leave a restart note if interrupted: last command, observed result, one question, next experiment. Keep only one active exercise. Revisit a solved problem a week later using a different input or module without the worked solution.

Ask AI for one explanation or hint after writing what you think the code does. Request a counterexample or a review instead of an entire implementation. Record assistance honestly, then do a nearby problem without generated code. An independent attempt that reveals a gap is useful evidence.

## What this repository supplies

The [original course map](../../README.md) and sprint notes are references for later exploration. The service uses in-memory repositories; readiness reports `durable = false`, and [Program.cs](../../src/GlobeHire.Api/Program.cs) configures no real authentication. A model or preview endpoint is not an operated workflow. Exercises below explicitly propose learner changes; this curriculum does not implement those features. Use fictional data throughout.

Keep a small personal learning log: date, method or requirement, prediction, test/result, help used, and next unassisted variation. A few precise notes are more useful than a copied explanation of every pattern.

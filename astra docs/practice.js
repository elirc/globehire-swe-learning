"use strict";

// Predictions are checked against the referenced teaching code, not executed here.
const learningSessions = {
  reading: {
    title: "Read one C# method without guessing",
    duration: "25–35 minutes · start here",
    href: "foundations/01-csharp-in-this-repo.md",
    steps: [
      "Open Money.cs and find Money.Of. Name its two inputs and the type of value it returns.",
      "Trace Money.Of(12.345m, \" usd \") on paper. Write the amount and currency you expect before reading the answer.",
      "Use the checks below, then explain each line in your own words. Save one corrected prediction in the notebook."
    ],
    evidence: "I traced Money.Of with an input, intermediate values, and return value. The line I initially misunderstood was…",
    questions: ["money", "exception"]
  },
  testing: {
    title: "Write and explain your first focused test",
    duration: "35–50 minutes · after the C# reading session",
    href: "foundations/02-debugging-and-first-test.md",
    steps: [
      "Read one existing MoneyTests method. Identify the setup, the operation being tested, and the assertion.",
      "Follow the guided Multiply_ByTwo_ReturnsDoubleAmount example. Predict the returned amount before running it.",
      "Run that one test. Temporarily expect 21 instead of 20, explain the assertion failure, then restore 20. Try the divide-by-zero exercise when this feels clear."
    ],
    evidence: `Test name and command:
What Arrange / Act / Assert mean here:
Observed failure and correction:
Help used:
One nearby case I can try alone:`,
    questions: ["exception", "test"]
  },
  feature: {
    title: "Turn a small request into reviewable work",
    duration: "45–60 minutes · after the foundation exit checks",
    href: "curriculum/feature-tickets.md",
    steps: [
      "Choose the first ticket you have the prerequisites for. Write one accepted input and one rejected input.",
      "Identify the owning rule and the smallest test that could expose a mistake. Implement one acceptance criterion.",
      "Review the diff, record the test result, and answer a transfer question without copying the guided example."
    ],
    evidence: `Ticket and acceptance example:
My change and focused check:
Rejected case:
Review feedback or solo review:
What I still need help with:`,
    questions: ["test", "tenant"]
  },
  depth: {
    title: "Explain one failure before designing a fix",
    duration: "45–60 minutes · after independent feature work",
    href: "engineering/05-concurrency-and-idempotency.md",
    steps: [
      "Read the offer mutation and its repository lock. Draw two approvals using the same expected version.",
      "Write what the current test proves and what it cannot prove across separate processes.",
      "Compare two possible designs, choose a constraint, and propose a reproducible test. Do not add a database just to complete this session."
    ],
    evidence: `Failure timeline:
Existing guarantee and its boundary:
Two options and my choice:
Evidence needed next:`,
    questions: ["tenant", "race"]
  }
};

const knowledgeChecks = [
  {
    id: "money", prompt: "Money.Of(12.345m, \" usd \") returns which amount and currency?",
    options: ["12.35 and USD", "12.34 and USD", "12.345 and the original spaces"], answer: 0,
    hint: "Follow normalizedCurrency first. Then find Round and the explicit MidpointRounding choice.",
    explanation: "Trim removes the surrounding spaces, ToUpperInvariant produces USD, and Round uses two decimal places with AwayFromZero. Here the positive midpoint rounds to 12.35. The m suffix makes the literal a decimal.",
    retry: "Trace Money.Of(1.235m, \" gbp \") on paper, then check the source without copying this answer.",
    href: "../src/GlobeHire.Domain/Common/Money.cs", lesson: "foundations/01-csharp-in-this-repo.md"
  },
  {
    id: "exception", prompt: "What happens when Money.Of(10m, \"USD\").Divide(0m) runs?",
    options: ["It returns zero dollars", "It throws a business-rule exception before returning a result", "It returns the original amount"], answer: 1,
    hint: "Read the if condition at the start of Divide. What does throw do to this method's normal return path?",
    explanation: "The divisor == 0 branch throws BusinessRuleViolationException with code money.divide_by_zero. Execution does not continue to the return statement. A test should expect this rejection rather than an amount.",
    retry: "Explain why dividing by 2m follows a different path. Predict the result before running it.",
    href: "../src/GlobeHire.Domain/Common/Money.cs", lesson: "foundations/02-debugging-and-first-test.md"
  },
  {
    id: "test", prompt: "You want to protect the divide-by-zero rule. Which assertion gives the clearest evidence?",
    options: ["The test method ran without checking a result", "The specific business exception is thrown and its Code is money.divide_by_zero", "Some exception occurs somewhere while setting up the test"], answer: 1,
    hint: "Identify the operation under test. Could an unrelated setup failure make your assertion pass?",
    explanation: "Arrange valid money first. Put Divide(0m) inside Assert.Throws, then assert the returned exception's Code. This distinguishes the intended rejection from a bad-currency failure during setup. The guided lesson shows the C# syntax.",
    retry: "Design a nearby currency-mismatch test. State the valid setup, the one operation under test, and the expected rule code before writing code.",
    href: "../tests/GlobeHire.Domain.Tests/Common/MoneyTests.cs", lesson: "foundations/02-debugging-and-first-test.md"
  },
  {
    id: "tenant", prompt: "A known resource returns 404 under another client route. What does this test establish?",
    options: ["The caller's identity is authenticated", "Every endpoint enforces every permission", "That tested lookup respects the supplied client boundary"], answer: 2,
    hint: "Separate the client value in a URL from evidence that the caller is allowed to act for that client.",
    explanation: "The test demonstrates scoped lookup for that route and case. Program.cs does not configure real authentication. It cannot prove caller identity or universal authorization coverage.",
    retry: "Choose another endpoint and name the missing test or identity input you would need before extending this claim.",
    href: "../src/GlobeHire.Api/Program.cs", lesson: "engineering/04-tenant-and-security-boundaries.md"
  },
  {
    id: "race", prompt: "Two offer approvals use expected version 1 through the same in-memory repository. What guarantee is intended?",
    options: ["One commits and the other conflicts; the lock covers lookup, version check, and mutation in that repository instance", "Both must commit because the roles differ", "The process lock also coordinates every separate API server"], answer: 0,
    hint: "Read MutateAsync. Identify what is inside the lock and where that lock exists.",
    explanation: "The first successful mutation advances the version, so the next expected-version-1 mutation is rejected. The lock is local to that repository instance. It does not provide database durability or coordination across processes, and returning a mutable object raises a separate response-snapshot question.",
    retry: "Draw a crash or multi-process scenario that this test does not cover. Propose the smallest additional evidence needed.",
    href: "../src/GlobeHire.Infrastructure/Offers/InMemoryOfferRepository.cs", lesson: "engineering/05-concurrency-and-idempotency.md"
  }
];

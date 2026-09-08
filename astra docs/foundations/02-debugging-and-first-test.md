# Debugging and your first regression test

**Prerequisites:** complete the `Money` reading exercises in [C# in this repository](01-csharp-in-this-repo.md), and run one existing test. This lesson assumes you are still learning how to read methods and write basic tests. Keep the source open beside the instructions.

**Outcome:** turn a precise behavior into a test, explain a failure, and repeat with less help. All code changes below are learner exercises; adding this guide has not changed the application or tests.

## First, read a test as a small program

Open [MoneyTests.cs](../../tests/GlobeHire.Domain.Tests/Common/MoneyTests.cs). `[Fact]` marks a test method for xUnit to discover. The method name describes the case. It returns `void` because this synchronous test does not return a result to its caller. The test framework reports whether it finished successfully or threw a failure.

`Of_RoundsMidpointsAwayFromZero` calls `Money.Of(10.125m, "usd")`, then checks its amount and currency. The production method calculates values; the assertions compare those values with expectations. A passing test checks these particular inputs and claims, not every possible input.

Arrange–Act–Assert (AAA) is a reading pattern:

| Part | Question | In this example |
| --- | --- | --- |
| Arrange | What input and starting state do I need? | Amount `10.125m`, currency `"usd"`; both are inline literals |
| Act | What behavior do I execute? | Call `Money.Of(...)` |
| Assert | What observable result must hold? | Amount is `10.13m`; currency is `"USD"` |

AAA does not require three comments or exactly three statements. Its purpose is to make the cause and expected effect easy to see.

## A fully guided test with one assertion

Before editing, inspect your workspace as described in [the Git lesson](03-http-git-and-feature-work.md). Preserve existing changes. In the existing `MoneyTests` class, add this small practice test:

```csharp
[Fact]
public void Multiply_ByTwo_ReturnsDoubleAmount()
{
    var original = Money.Of(10m, "USD");

    var result = original.Multiply(2m);

    Assert.Equal(20m, result.Amount);
}
```

Read each line aloud. Arrange creates valid money. Act calls the instance method on that value with multiplier `2m`. Assert checks one returned property. Put the method inside the class braces, alongside the existing methods, not inside another method. The existing file already imports the domain namespace and its test project supplies xUnit usings.

Run this exact filter:

```powershell
dotnet test tests/GlobeHire.Domain.Tests --filter FullyQualifiedName~Multiply_ByTwo_ReturnsDoubleAmount
```

**Expected:** one discovered test passes. Output formatting and elapsed time may vary. Zero matching tests means check the file, method name, `[Fact]`, and filter. A build error means no conclusion about the behavior yet; read the first compiler error before chasing later ones.

Now change only `20m` in the assertion to `21m` and run again. **Expected:** an assertion failure showing expected 21 and actual 20. Explain why this is a deliberately incorrect expectation, not a newly discovered bug. Restore the expected value to `20m` and rerun. Keep a note of both outcomes.

<details>
<summary>Why this test is only a first step</summary>

It checks multiplication for one positive amount and multiplier. It does not establish rounding behavior, currency preservation, zero division, or every financial rule. The small scope makes it possible to learn how a test works; the next test protects a more distinctive rule.

</details>

## Trace a failure path before writing the regression

Open [Money.cs](../../src/GlobeHire.Domain/Common/Money.cs) and locate `Divide`. The current implementation rejects zero with a `BusinessRuleViolationException` whose code is `money.divide_by_zero` before it evaluates the arithmetic. The existing `MoneyTests` did not contain a `Divide` test when this guide was written; search again before adding coverage.

```powershell
rg -n "Divide|divide_by_zero" tests/GlobeHire.Domain.Tests/Common/MoneyTests.cs src/GlobeHire.Domain/Common/Money.cs
```

Write the behavior in plain language: **given valid money, dividing by zero reports the stable domain error code `money.divide_by_zero`.** A regression test records behavior that should continue to work. It can protect an already-correct implementation; it need not start with a product defect.

Trace these steps on paper or with your editor's debugger:

1. The caller constructs `Money.Of(10m, "USD")`.
2. The caller invokes `Divide(0m)`; the parameter `divisor` now contains zero.
3. The condition `divisor == 0` evaluates to true.
4. The method constructs and throws the custom exception.
5. The arithmetic and normal `return` are skipped.
6. The test catches the expected type and checks its code.

If your editor supports debugging .NET tests, put a breakpoint on the `if` line, use its **Debug test** action, inspect `divisor` and `Amount`, then step. A breakpoint pauses execution; stepping follows the next executed line. Do not install another debugger just to finish this lesson: annotate the same path in source and verify it using the test runner.

## Write the regression with a hint ladder

Add a `[Fact]` named `Divide_ByZero_UsesStableBusinessError`. Arrange a valid `Money`, act by dividing by zero, and check the exception code. Try for five minutes before opening the first hint.

<details>
<summary>Hint 1 — Find a nearby pattern</summary>

The existing `Add_DifferentCurrencies_RejectsAmbiguousArithmetic` test already checks a thrown `BusinessRuleViolationException` and its `Code`. Borrow the test structure, then choose inputs for the division rule.

</details>

<details>
<summary>Hint 2 — Delay the throwing call</summary>

`Assert.Throws<BusinessRuleViolationException>(() => money.Divide(0m))` executes the supplied action and returns the caught exception. The `() =>` lambda supplies a small function to execute; calling `money.Divide(0m)` before `Assert.Throws` would let the exception escape before the test can inspect it.

</details>

<details>
<summary>Hint 3 — Complete worked example</summary>

```csharp
[Fact]
public void Divide_ByZero_UsesStableBusinessError()
{
    var money = Money.Of(10m, "USD");

    var exception = Assert.Throws<BusinessRuleViolationException>(() => money.Divide(0m));

    Assert.Equal("money.divide_by_zero", exception.Code);
}
```

The `Assert.Throws` both executes the behavior and checks its exception type. The final assertion checks the domain-specific reason. This protects a contract more precisely than checking only that some exception occurs.

</details>

Run:

```powershell
dotnet test tests/GlobeHire.Domain.Tests --filter FullyQualifiedName~Divide_ByZero_UsesStableBusinessError
```

**Expected:** one discovered test passes against the current implementation. Record whether you used a hint. Tomorrow, recreate the reasoning without opening the answer; copying the sample is a starting exercise, not evidence of independence.

## Learn what a useful red test proves

An assertion intentionally set to the wrong value proves you can recognize a test failure. To check whether the regression detects a broken production rule, you can perform this optional temporary mutation after reviewing the original file diff:

1. Note the existing exception code in `Money.Divide` and any prior edits to this method.
2. Change only that code to `money.wrong_code`.
3. Run the new division test. Expect a code mismatch failure.
4. Manually restore just your one-line mutation, preserving prior work.
5. Rerun. Expect a pass, then inspect the diff to confirm the production mutation is gone.

This is a controlled exercise, not a discovered product defect. Do not commit the deliberate mutation. Do not restore the whole file if it contains someone else's changes. If you cannot clearly identify your own line, skip this optional step and keep the simpler assertion-failure evidence.

## Diagnose the layer before changing code

| Observation | First question | Useful next action |
| --- | --- | --- |
| `dotnet` cannot run | Can the required SDK be found? | Follow [setup](../SETUP.md); save the exact error |
| C# compiler error | Does the code parse and type-check? | Read the first file/line and inspect braces, names, and types |
| No matching tests | Did the runner discover the method? | Check `[Fact]`, filter spelling, and test project |
| Wrong expected amount | Is the test expectation justified by the rule? | Trace input, rounding, and result before editing |
| Wrong exception type | Did execution reach the intended guard? | Check arranged input validity and the throwing line |
| Test passes but app request fails | Did the test cover HTTP behavior? | Trace the endpoint and use API tests for that contract |

Do not solve an assertion failure by blindly replacing the expected value with the actual one. First decide whether the specification, test, or implementation is wrong and state your evidence.

## Transfer: less help, a new case

Choose **one** case. Write the behavior sentence, prediction, test, focused command, and limitation without copying a prior method wholesale:

- `Money.Of(10m, " usd ")` should normalize surrounding whitespace and letter case. Check the currency property.
- `Money.Of(-10.125m, "USD")` should round the negative midpoint away from zero. Check the amount.

You have already seen the relevant methods. This time, no full solution is provided. If stuck, identify whether your gap is test syntax, the rule, or locating the correct method; open only that part of the earlier lesson.

**Exit criteria:** one independent test passes, you can explain its AAA structure and what defect it would detect, and you can distinguish a build failure from an assertion failure. Run the domain test project after your final edit. For a shareable code change, follow all checks in [CONTRIBUTING](../../CONTRIBUTING.md) and [CI](../../.github/workflows/ci.yml), including the Release suite. Continue with [HTTP and reviewable feature work](03-http-git-and-feature-work.md).

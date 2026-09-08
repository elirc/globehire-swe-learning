# Read C# through one small behavior

**Prerequisites:** locate a file and run the single test in [session 1](00-start-here.md). You do not need to know every C# feature. This lesson teaches the vocabulary needed to trace the existing code, then asks you to apply it.

**Outcome:** explain a function's inputs, control flow, returned value, and failure path; recognize the types involved when that function becomes part of a request.

**For your first session:** read only the next two sections, through the worked `Money.Of` answer notes. Then try [the one-assertion test](02-debugging-and-first-test.md). The later sections introduce vocabulary you will meet when tracing a request; revisit them during sessions 4–5. You do not need to understand interfaces or asynchronous execution before writing your first test.

## A value, a type, and a name

From [MoneyTests.cs](../../tests/GlobeHire.Domain.Tests/Common/MoneyTests.cs):

```csharp
var money = Money.Of(10.125m, "usd");
Assert.Equal(10.13m, money.Amount);
Assert.Equal("USD", money.Currency);
```

`10.125m` is a decimal number; the `m` asks C# to treat the literal as `decimal`. `"usd"` is a `string`, a sequence of characters. `money` is a local variable, a name referring to the result in this method. `var` tells the compiler to infer its type from the expression; the variable still has the specific type `Money`.

`Money.Of(...)` calls a **static method** on a type. Its two arguments supply the amount and currency. The method returns a `Money` value. `money.Amount` and `money.Currency` read properties on that value. A semicolon ends each statement. `Assert.Equal(expected, actual)` checks the result; it does not change it.

Open [Money.cs](../../src/GlobeHire.Domain/Common/Money.cs) beside the test. Match each argument to a parameter:

```csharp
public static Money Of(decimal amount, string? currency)
```

Read that declaration as: callers can access this method (`public`), it belongs to the type (`static`), returns `Money`, is named `Of`, and accepts a decimal amount and a possibly missing currency string. The parameter names exist inside the method; they need not match the caller's local variable names.

**Predict:** after `var original = Money.Of(10m, "USD"); var doubled = original.Multiply(2m);`, what are both amounts? Does assigning `doubled` replace `original`?

<details>
<summary>Check your reasoning</summary>

`original.Amount` is 10 and `doubled.Amount` is 20. `Multiply` returns a new value through `Of`; it does not assign to `original`. The caller must use the returned value. The expression-bodied method's `=>` is a compact way to return the expression following it.

</details>

## Follow control flow before memorizing vocabulary

Inside `Of`, the code begins with:

```csharp
var normalizedCurrency = currency?.Trim().ToUpperInvariant();
```

`Trim()` removes surrounding whitespace. `ToUpperInvariant()` changes letters to uppercase without depending on the user's language settings. `?.` conditionally accesses a member: when `currency` is `null`, this chain produces `null` instead of attempting the string operations. `string?` tells readers and the compiler that null is permitted; it does not validate the argument automatically.

The `if` that follows rejects null, a length other than three, or a character that is not an uppercase ASCII letter. `||` means OR and stops as soon as a condition is true. Thus, the later length check is not evaluated when the null check is true. `!` negates a boolean condition. `All(...)` asks whether every character satisfies the provided predicate, here `char.IsAsciiLetterUpper`.

A failing rule uses `throw new BusinessRuleViolationException(...)`. `new` creates an instance. Throwing interrupts the usual return path; a caller or a higher layer must handle the exception. The custom exception exposes `Code`, allowing tests and clients to distinguish reasons without depending on the human-readable sentence.

Valid input reaches `return new Money(Round(amount), normalizedCurrency);`. `Round` uses two decimal places with midpoint rounding away from zero. The constructor is `private`, so external callers use `Of` for this normal construction path. `Money` is a `readonly record struct`: it is a value type, provides value-based equality, and its instance state is readonly. These features help represent an amount and currency together; they do not replace validation. In particular, structs still have a default value, so do not assume every possible `Money` was created through `Of`.

| Predict before opening the answer | What to record |
| --- | --- |
| `Money.Of(-10.125m, " usd ")` | Amount, currency, and the normalization steps |
| `Money.Of(10m, null)` | Return or exception; the stable error code |
| `Money.Of(10m, "US1")` | Which condition rejects the value |
| `Money.Of(10m, "ZZZ")` | Whether this factory checks an actual currency registry |
| `Money.Of(10m, "USD").Divide(0m)` | Which method rejects zero and why |

<details>
<summary>Worked answer notes</summary>

The first produces amount `-10.13m` and currency `USD`. The null and `US1` calls throw `money.currency_invalid`; `US1` has the right length but fails the character rule. `ZZZ` passes this factory: the observed implementation checks an ISO-style shape, not membership in an official currency registry. Division by zero is rejected in `Divide` with `money.divide_by_zero` before performing the arithmetic. These are source-grounded predictions; run a test when you need execution evidence.

</details>

## Methods, classes, and responsibilities

`money.Add(other)` is an **instance method**: it works with the receiving value and an argument. The private `EnsureSameCurrency` method checks a rule before addition. Read its failure path before reading the arithmetic.

By contrast, [CreateWorkforcePlanHandler](../../src/GlobeHire.Application/WorkforcePlans/CreateWorkforcePlan.cs) is a `sealed class`. A class is a reference type, and `sealed` prevents subclassing. Its constructor receives objects it needs and stores them in private readonly fields such as `_repository`. `readonly` means the field is not reassigned after construction here; it does not make the referenced repository or its contents immutable.

The handler coordinates work. `Money` enforces a small amount/currency rule. A [CreateWorkforcePlanRequest](../../src/GlobeHire.Contracts/V1/WorkforcePlans/CreateWorkforcePlanRequest.cs) is a `sealed record` carrying incoming fields such as `RoleTitle`. A request record is not evidence those fields satisfy domain rules: the handler and domain factory still validate them.

`namespace` groups type names, and `using` makes names from a namespace available without their full prefixes. They do not themselves run code or make an HTTP request. Braces group a class or method body. Access modifiers such as `public` and `private` state who can use a member.

**Exercise:** locate one constructor, one property, one field, one static method, and one instance method across these files. Explain what each does using an actual line of code.

## Interfaces and collections are concrete tools

[IWorkforcePlanRepository](../../src/GlobeHire.Application/WorkforcePlans/IWorkforcePlanRepository.cs) declares operations the handler can call. It is an **interface**, a contract; it does not itself contain the in-memory storage. [InMemoryWorkforcePlanRepository](../../src/GlobeHire.Infrastructure/WorkforcePlans/InMemoryWorkforcePlanRepository.cs) implements it. In [Program.cs](../../src/GlobeHire.Api/Program.cs), service registration connects that contract to the implementation. Constructor injection means the handler receives its dependency instead of creating it internally.

The repository contains `Dictionary<PlanKey, WorkforcePlan> _plans = [];`. A dictionary maps keys to values. The generic arguments between `<` and `>` specify their types, and `[]` initializes an empty collection using the declared target type. Its `PlanKey` includes both the client ID and plan ID. `TryGetValue(key, out var plan)` reports whether a key exists and places the found value in `plan`; this repository returns null when it finds no plan.

The country-policy interface returns `IReadOnlyList<CountryEmploymentPolicy>`. A list is a sequence of items. This interface does not give the caller list mutation methods; it does not prove the entire underlying object graph is immutable.

**Predict:** if `_plans` contains a key for client A, can a lookup using client B and the same plan ID retrieve that entry? Point to the exact key construction supporting your answer. Why does that alone not identify who the HTTP caller is?

<details>
<summary>Check the boundary</summary>

No: `FindAsync` constructs `new PlanKey(clientId, planId)`, so the different client ID produces a different key. This is scoped storage lookup. It does not establish authentication or prove a caller has permission to name that client.

</details>

## Async without magic

The handler declares `async Task<CreateWorkforcePlanResult> HandleAsync(...)`. A `Task<T>` represents an operation whose completion produces a `T` or fails. `await` allows the method to obtain a completed result and suspend while waiting if necessary; it does not automatically mean another thread is running your method.

The current in-memory repository returns `Task.FromResult(...)`, an already completed task. A future I/O implementation could use real asynchronous operations behind the same interface. Do not describe the existing dictionary as a database just because its method returns a task. `CancellationToken` carries a request to stop work, and the repository explicitly checks it. Cancellation is cooperative, not an automatic undo operation.

The existing `.ConfigureAwait(false)` controls continuation-context capture. You can leave it in place while learning the request flow; understanding every scheduling detail is not a prerequisite for identifying the next executed statement.

**First-session exit check:** without answer notes, explain the values and failure path of a fresh `Money.Of` call, then write a test in [the next lesson](02-debugging-and-first-test.md).

**Later request-tracing check:** distinguish a class from an instance, an interface from its implementation, a dictionary from durable storage, and an awaited result from a new thread. If one is unclear, revisit just that section during sessions 4–5.

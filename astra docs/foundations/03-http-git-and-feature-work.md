# HTTP, Git, and a reviewable first change

**Prerequisites:** explain a simple C# method and write one test from [the previous lesson](02-debugging-and-first-test.md). Complete API setup in [SETUP](../SETUP.md) for the live exercise. The Git inspection steps can be used before any earlier editing exercise.

**Outcome:** connect a request to code and storage, preserve existing work, and present one bounded change with evidence. The requests below exercise current behavior; the suggested test changes remain learner work.

## The two things you can run

The learning studio, `astra docs/index.html`, is a static browser page for study resources and personal progress. The .NET application in `src/GlobeHire.Api` is an HTTP API used for practice. Opening the studio does not start that API. Serving the static files with Python does not run C#.

An HTTP client sends a **request**: a method, URL, headers, and sometimes a body. The API sends a **response**: a status code, headers, and sometimes a body. JSON is a text format used for the body; it is not a database. A browser, PowerShell, and an automated API test can all act as clients.

| Part | Example | Meaning in this app |
| --- | --- | --- |
| Method | `POST` | Ask the workforce-plan endpoint to create a plan |
| Path | `/api/v1/clients/learning-client/workforce-plans` | Select the route and client scope |
| Request header | `Content-Type: application/json` | Describe how the body is encoded |
| Request header | `Idempotency-Key: ...` | Supply the required request key; deeper retry design comes later |
| Request body | `roleTitle`, `countryCode`, and other fields | Supply the contract's inputs |
| Status | `201 Created` | A new plan was created |
| Response header | `Location` | The path at which the created plan can be retrieved |
| Response body | ID, role title, quote, version | A serialized response contract |

`GET` retrieves a plan. This slice returns `200` for a found plan and `404` when a valid scoped lookup finds none. Business-rule failures are mapped to `422` in the demonstrated cases. Do not generalize that every possible failure is `422`: malformed requests and other failure types can take different paths. Read the actual response.

## Observe the running application

In one terminal at the repository root:

```powershell
dotnet run --project src/GlobeHire.Api
```

Keep that terminal running. Read its listening URL. The checked-in HTTP launch profile uses `http://localhost:5229`; use the printed value if yours differs. In a second terminal:

```powershell
$learningApiBase = 'http://localhost:5229'
Invoke-RestMethod -Uri "$learningApiBase/health/ready"
```

**Expected:** `status` is `ready`, `storage` is `in-memory`, and `durable` is `false`. Readiness here does not mean production readiness. If connection fails, check whether the API is running and whether the port matches its output.

Now create a plan. These fields follow the current [request contract](../../src/GlobeHire.Contracts/V1/WorkforcePlans/CreateWorkforcePlanRequest.cs) and [API test fixture](../../tests/GlobeHire.Api.Tests/WorkforcePlans/WorkforcePlanApiTests.cs):

```powershell
$learningClientId = 'learning-client-' + [guid]::NewGuid().ToString('N')
$learningRequestKey = 'learning-request-' + [guid]::NewGuid().ToString('N')
$learningBody = @{
    roleTitle = 'Engineer'
    countryCode = 'US'
    proposedStartDate = '2099-08-01'
    annualCompensation = 120000
    currency = 'USD'
} | ConvertTo-Json
$learningCreate = Invoke-WebRequest -UseBasicParsing `
    -Uri "$learningApiBase/api/v1/clients/$learningClientId/workforce-plans" `
    -Method Post `
    -ContentType 'application/json' `
    -Headers @{ 'Idempotency-Key' = $learningRequestKey } `
    -Body $learningBody
$learningCreate.StatusCode
$learningCreate.Headers['Location']
$learningPlan = $learningCreate.Content | ConvertFrom-Json
$learningPlan
```

The backtick at the end of each continued PowerShell line must be its last character. Alternatively, put the `Invoke-WebRequest` command on one line. The far-future date matches the existing test fixture; it is an exercise input, not a suggested employment date.

**Expected:** status `201`, a `Location` containing a generated plan ID, and a response whose country is `US`. The checked-in test asserts an estimated monthly total of `11,700` under policy `US-2026.1` for these inputs. If a later policy changes the result, inspect the selected policy before changing expectations.

Retrieve the resource using its returned location:

```powershell
$learningLocation = [string]$learningCreate.Headers['Location']
$learningGet = Invoke-WebRequest -UseBasicParsing -Uri "$learningApiBase$learningLocation"
$learningGet.StatusCode
$learningRetrieved = $learningGet.Content | ConvertFrom-Json
$learningRetrieved.Id -eq $learningPlan.Id
```

**Expected:** status `200` and `True` for equal IDs. You have tested a real request/response path. You have not proved every input is validated or that state survives a restart.

## Find the path in source

Read only the create and get methods first. Add one sentence beside each arrow in your notes:

```text
HTTP request
  → WorkforcePlanEndpoints: route and incoming contract
  → CreateWorkforcePlanHandler: coordinate validation and creation
  → Money / WorkforcePlan: enforce business rules
  → IWorkforcePlanRepository → InMemoryWorkforcePlanRepository: store or find
  → WorkforcePlanContractMapper → HTTP response
```

Follow [endpoints](../../src/GlobeHire.Api/WorkforcePlans/WorkforcePlanEndpoints.cs), [create handler](../../src/GlobeHire.Application/WorkforcePlans/CreateWorkforcePlan.cs), [domain factory](../../src/GlobeHire.Domain/WorkforcePlans/WorkforcePlan.cs), [repository](../../src/GlobeHire.Infrastructure/WorkforcePlans/InMemoryWorkforcePlanRepository.cs), and [mapper](../../src/GlobeHire.Api/WorkforcePlans/WorkforcePlanContractMapper.cs). The [get handler](../../src/GlobeHire.Application/WorkforcePlans/GetWorkforcePlan.cs) provides a shorter second trace.

The handler uses a repository interface. The current implementation uses dictionaries held by the API process. It is not a SQL database. The singleton registration in [Program.cs](../../src/GlobeHire.Api/Program.cs) shares that repository within one running app; it does not make data durable or share it across separate processes.

**Predict/check:** if this is your disposable practice API, stop it with `Ctrl+C`, restart it, and repeat the GET using the same saved URL. Expect `404` because the dictionary was recreated empty. PowerShell reports non-success HTTP statuses as errors; inspect the shown status rather than interpreting this as a C# compiler failure. Recreate a plan to continue. Restarting removes all state in that practice process, so do this only when the process is yours to restart.

<details>
<summary>Explain the result before reading</summary>

The old ID still appears in your terminal, but no entry with that key exists in the new process's dictionary. A client retaining a URL does not preserve server state. A successful POST/GET test within one process is not a persistence test.

</details>

## Git: see existing work before touching it

Git records snapshots of tracked files. Your **working tree** is what is currently on disk; the **index** holds changes staged for a commit; a **commit** records a snapshot. A branch names a line of commits. It does not magically isolate uncommitted edits from other work in the same directory.

Run these read-only inspections:

```powershell
git status --short
git branch --show-current
git diff --stat
git diff -- tests/GlobeHire.Domain.Tests/Common/MoneyTests.cs
git diff --cached --stat
```

`git diff` shows unstaged tracked edits. `git diff --cached` shows staged edits. Newly created untracked files appear in `git status`; they do not appear in ordinary `git diff` until added. Record which files were already modified before your exercise. In a shared workspace, inspect the target file again just before editing.

For a standalone practice session, a new local branch can be created without discarding the current working tree:

```powershell
git switch -c learning/money-foundations
```

Choose an unused name if that one exists. If you are already working in the agreed task branch or others are actively using this checkout, continue in that branch instead of switching the shared checkout. Existing changes remain existing changes; do not treat them as yours. If Git reports a conflict or refuses an operation, stop and inspect its explanation rather than forcing it.

Do not use a whole-file restore to undo one practice line in a file with other changes. Manually reverse your exact edit after inspecting the diff. Do not use reset, clean, or force operations for this lesson.

## A first change another engineer can review

**Task:** make whitespace normalization explicit in a test. The current `Money.Of` already trims and uppercases input. This is a coverage improvement, not a claim that production normalization was broken.

1. Search existing `MoneyTests` to check whether your exercise from the previous lesson already covers this case. If it does, review that same change rather than adding a duplicate.
2. Write acceptance criteria: given amount 10 and currency `" usd "`, the resulting currency is `"USD"`.
3. Add one focused test in the existing class. Use a behavior-revealing name and assert the currency property. Do not refactor production code to satisfy an already-correct behavior.
4. Run the named test, then the domain test project. Inspect the final diff and whitespace:

   ```powershell
   dotnet test tests/GlobeHire.Domain.Tests
   git diff --check
   git diff -- tests/GlobeHire.Domain.Tests/Common/MoneyTests.cs
   ```

5. Write the review note below, using your actual outcomes. Follow [CONTRIBUTING](../../CONTRIBUTING.md) and [CI](../../.github/workflows/ci.yml) for a shareable code change. The existing CI includes locked restore, formatting verification, Release build/test, package audit, and secret scanning; do not report them as passed unless they ran.
6. If you choose to commit, select your own changes with `git add -p -- tests/GlobeHire.Domain.Tests/Common/MoneyTests.cs`, inspect `git diff --cached`, and commit only when the staged content is understood. If your edits share a hunk with unrelated work, do not stage the whole hunk blindly. A reviewed local diff is sufficient to finish the learning exercise; publishing is separate.

```text
Problem: Surrounding-whitespace currency normalization lacked explicit coverage.
Change: Added a focused test of the public Money.Of result.
Evidence: [exact commands and observed results]
Scope: [files changed by me; any pre-existing changes left intact]
Limit: This checks the supplied normalization case, not official currency membership.
```

For a future behavior change, use the same process but start by proving the intended difference: explain the trigger, write an assertion for the desired result, observe it fail for the relevant reason, implement the smallest justified change, and check the affected layers. Do not turn every test exercise into a new endpoint or abstraction.

**Exit criteria:** you can name the request method, path, header, body, and response status; trace the create flow; explain in-memory state loss; and show a focused diff while preserving existing edits. Reproduce the basic test exercise without answer notes, then continue with [request tracing and boundaries](../engineering/01-request-tracing-and-boundaries.md).

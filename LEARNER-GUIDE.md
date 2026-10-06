# Learner guide

GlobeHire is a .NET 10 modular monolith (about 2.7k lines under `src/`) that teaches employer-of-record business logic over fifteen sprints. Storage is in-memory and there is **no authentication**: the tenant is whatever `{clientId}` the URL says. This copy adds two runtime hardenings on top of the v1.0.0 course (a shared `If-Match` parser and approval-role validation) and a beginner-to-senior study companion in [`astra docs/`](astra%20docs/README.md).

## Where to start

- **New to C# or to writing tests?** Begin with [your first five sessions](astra%20docs/foundations/00-start-here.md), then the [setup guide](astra%20docs/SETUP.md). Open the offline [learning studio](astra%20docs/index.html) in a browser to track evidence.
- **Comfortable reading C#?** Read this page, then pick a lab from the [skills assessment](astra%20docs/curriculum/skills-assessment.md) and [practice labs](astra%20docs/curriculum/practice-labs.md).
- **Studying the original course?** Use the sprint method at the end of this page with `docs/sprints/`.

## Repository map

| Path | What lives there |
| --- | --- |
| `src/GlobeHire.Domain` | Aggregates and value objects (`HireCase`, `EmploymentOffer`, `Employment`, `Money`, `ClientId`). No ASP.NET or storage references. |
| `src/GlobeHire.Application` | Use-case handlers and the ports they need (`IHireCaseRepository`, `IOfferRepository`, `IClock`, `IIdGenerator`). |
| `src/GlobeHire.Infrastructure` | In-memory adapters: dictionaries guarded by a `Lock`. |
| `src/GlobeHire.Contracts/V1` | Request/response records that form the public JSON. |
| `src/GlobeHire.Api` | `Program.cs` wiring, minimal-API endpoint files, `Concurrency/VersionPrecondition.cs`, `Errors/ApiExceptionHandler.cs`. |
| `tests/` | Four xUnit projects, 82 cases: Domain 45, Application 4, API 30, Architecture 3. |
| `docs/` | The fifteen-sprint decision trail: sprints, concepts, ADRs, operations, security. |
| `astra docs/` | Foundations, curriculum, engineering chapters, and the studio. `CHANGE-REPORT.md` and `UPSKILLING-REVIEW.md` are dated records of how it was built. |

## Reading order (first day)

1. `src/GlobeHire.Api/Program.cs`: lines 31–45 register every adapter and handler; lines 72–82 map every feature.
2. `src/GlobeHire.Domain/HireCases/HireCase.cs`: the smallest complete state machine (Draft → ReadyForReview, version check first).
3. `src/GlobeHire.Application/HireCases/HireCaseUseCases.cs`: how a route string becomes a `ClientId` and finds the aggregate.
4. `src/GlobeHire.Infrastructure/HireCases/InMemoryHireCaseRepository.cs`: line 9 keys the dictionary by `(ClientId, Guid)`, and that key is the whole tenant boundary.
5. `src/GlobeHire.Api/Concurrency/VersionPrecondition.cs`: the one parser that four mutation routes share.
6. `src/GlobeHire.Domain/Offers/EmploymentOffer.cs` with `src/GlobeHire.Infrastructure/Offers/InMemoryOfferRepository.cs`: approvals, separation of duties, and the atomic `MutateAsync`.

## One request, end to end

The hiring path is: workforce plan → hire case → complete three tasks → submit → offer → two approvals → contract → employment. Trace one call from the middle, `PUT /api/v1/clients/client-acme/hire-cases/{id}/tasks/identity/complete` with `If-Match: "1"`:

| Step | Location | What happens |
| --- | --- | --- |
| 1 | `Program.cs:50-54` | Middleware stamps `X-Trace-Id` on the response. |
| 2 | `HireCases/HireCaseEndpoints.cs:16` | Route matches. `{id:guid}` sends a non-Guid ID to 404 before any handler runs. |
| 3 | `Concurrency/VersionPrecondition.cs:8-26` | Trims, strips exactly one pair of quotes, and accepts only a positive `int` with no sign or spaces. Anything else throws `concurrency.if_match_required`. |
| 4 | `HireCaseUseCases.cs:58` | `ClientId.Parse` (trims, 1–64 chars), then `FindAsync((client, id))`. A wrong client gets `null`. |
| 5 | `HireCaseUseCases.cs:59` | `hireCase?.CompleteTask(...)`: the `?.` means a foreign or unknown case is never touched. |
| 6 | `Domain/HireCases/HireCase.cs:85-106` | Version check, Draft check, task lookup, record replacement, `Version++`. |
| 7 | `HireCaseEndpoints.cs:82-91` | `null` → 404. Otherwise `ETag: "2"` and a 200 body. |
| 8 | `Errors/ApiExceptionHandler.cs:33` | Any `BusinessRuleViolationException` from steps 3–6 becomes a 422 Problem Details response with a stable `code` and `traceId`. |

Nothing is explicitly saved in step 6. The repository returned the stored object, so mutating it mutates the store.

## Tenant and authority table

There is no login, role claim, or membership check anywhere in `src/`.

| Route (under `/api/v1/clients/{clientId}`) | Tenant enforced by | Actor/role comes from | Cross-tenant result |
| --- | --- | --- | --- |
| `POST/GET workforce-plans` | `(ClientId, PlanId)` and `(ClientId, Idempotency-Key)` keys | n/a | GET → 404 |
| `POST/GET/PUT hire-cases...` | `(ClientId, Guid)` key | n/a | 404 (`HireCaseApiTests`) |
| `POST offers` | hire case found by `(ClientId, HireCaseId)` | n/a | 422 `hire_case.not_found` (body reference) |
| `POST offers/{id}/approvals` | `(ClientId, Guid)` inside `MutateAsync` | **request body** `role` and `actorId`; the role must be a defined `ApprovalRole` (`OfferEndpoints.cs:33`, `EmploymentOffer.cs:52`) | 404 |
| `POST offers/{id}/contract` | `(ClientId, Guid)` | n/a | 404 |
| `POST employments` | offer found by `(ClientId, OfferId)`; employment stored by `OfferId` only | body `workerReference` | 422 `offer.not_found` |
| `payroll/preview`, `people-operations/*`, `bulk/...validate`, `employment-changes/validate`, `reports/workforce` | **not used**: the handler never reads `clientId` | n/a | same response for any client |
| `contractor-invoices/validate`, `webhook-subscriptions/validate`, `compliance-cases/validate` | `ClientId.Parse` only (format check, no lookup) | n/a | same response for any client |

Role validation is *value* validation. Separation of duties (`EmploymentOffer.cs:73-78`) still compares two strings that the caller typed. [Tenant and security boundaries](astra%20docs/engineering/04-tenant-and-security-boundaries.md) and `docs/security/THREAT-MODEL.md` discuss what real authority would need.

## Running and testing

```powershell
dotnet restore GlobeHire.slnx --locked-mode
dotnet test GlobeHire.slnx --configuration Release                                    # 82 test cases
dotnet test tests/GlobeHire.Api.Tests --filter FullyQualifiedName~VersionPreconditionApiTests
dotnet test tests/GlobeHire.Domain.Tests --filter FullyQualifiedName~Of_RoundsMidpointsAwayFromZero
dotnet run --project src/GlobeHire.Api                                                # http://localhost:5229
```

`src/GlobeHire.Api/GlobeHire.Api.http` sets its host to `http://localhost:5077`, but `Properties/launchSettings.json` listens on 5229. Change the variable at the top of the `.http` file before sending requests. `.gitattributes` forces LF for `*.cs` to match `.editorconfig`. If `dotnet format` reports `ENDOFLINE` everywhere, see the setup guide's troubleshooting table.

## Check yourself

- **Goal:** list every route that reads `If-Match`. **Check:** `git grep -n "VersionPrecondition.Parse" src` returns four lines, two in `HireCaseEndpoints.cs` and two in `OfferEndpoints.cs`. These match the four operations in `VersionPreconditionApiTests`.
- **Goal:** predict the result of `If-Match: W/"1"` on task completion. **Check:** the test's invalid-input list includes `W/\"1\"`. After trimming, the value starts with `W`, so no quotes are stripped and `int.TryParse` fails, giving 422 `concurrency.if_match_required`.
- **Goal:** find the hire-case path that is *not* protected the way offers are. **Check:** `git grep -n "MutateAsync" src` matches offer files only. `ChangeHireCaseHandler` mutates at `HireCaseUseCases.cs:59`, after `FindAsync` has released the lock, so two requests carrying `If-Match: "1"` can both pass `EnsureVersion`. [Concurrency and idempotency](astra%20docs/engineering/05-concurrency-and-idempotency.md) explains why offers are safe.

## Studying a sprint

1. Read the milestone and stakeholder issue for the outcome and constraints.
2. Read commits in order and predict the next design pressure before opening the next one.
3. Start with the domain tests, then trace use case → adapter → endpoint → contract.
4. Read inline review comments and compare them with the ADR.
5. Run the focused test, break one invariant, and make the failure explain the business risk.

After Sprint 15, read the [flaw harvest](docs/quality/FLAW-HARVEST.md), [over-engineering review](OEReadMe.md), and [retrospective](docs/curriculum/RETROSPECTIVE.md) together.

## Review questions

- Which business fact must always remain true, and which aggregate owns it?
- Can a retry duplicate money, state transitions, audit records, or integration messages?
- Which tests would survive replacing ASP.NET Core or the in-memory adapters?
- What evidence is still missing before an operational or production claim is honest?

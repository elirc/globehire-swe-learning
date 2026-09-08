# Separate tenant lookup from permission to act

Estimated session: 75–120 minutes. Outcome: trace who supplies identity, which resource is selected, and which action is permitted without treating those as the same check.

## What is implemented

[InMemoryWorkforcePlanRepository](../../src/GlobeHire.Infrastructure/WorkforcePlans/InMemoryWorkforcePlanRepository.cs) stores plans using `(ClientId, PlanId)` and request identity using `(ClientId, IdempotencyKey)`. [InMemoryOfferRepository](../../src/GlobeHire.Infrastructure/Offers/InMemoryOfferRepository.cs) also requires a tenant in lookups and mutations. The application port makes the client argument explicit.

[Plan handler tests](../../tests/GlobeHire.Application.Tests/WorkforcePlans/CreateWorkforcePlanHandlerTests.cs) show that a lookup using a different client returns no plan. This establishes a useful storage boundary: knowing a plan ID alone is insufficient for that lookup.

Now read [Program.cs](../../src/GlobeHire.Api/Program.cs) and [OfferEndpoints](../../src/GlobeHire.Api/Offers/OfferEndpoints.cs). The app does not configure real authentication and authorization. Client identity comes from the URL, and approval role and actor ID come from request data. A tenant-bound repository does not establish that the caller is allowed to choose that tenant. Domain role validation establishes that a role value is recognized, not that the caller holds it.

## Trace an approval's trust assumptions

An approval needs at least four distinct answers:

1. Who is the authenticated caller?
2. Which tenant may that caller act within?
3. Does the selected offer belong to that tenant?
4. May this caller approve in the requested role, and does the transition satisfy separation of duties?

The existing code meaningfully handles tenant-scoped selection and domain transition rules. It does not provide the authenticated authority needed for the first two answers or for assigning the role. [EmploymentOffer](../../src/GlobeHire.Domain/Offers/EmploymentOffer.cs) compares actor IDs case-insensitively to prevent one actor satisfying both roles, but request-supplied strings cannot prove that two requests represent different people.

Worked counterexample: a caller sends `ActorId = "finance-person"` for Finance and `ActorId = "legal-person"` for Legal. Distinct strings satisfy the domain comparison. Without a trusted identity boundary, this is not verified separation between real operators. The correct lesson is to retain the domain invariant and supply authoritative identities to it.

## Proposed implementation exercise

Design an authenticated tenant context populated from a verified principal and a tenant-membership decision. Decide whether a route tenant must equal the active tenant or may be selected from an authorized set. Map actor ID from the principal instead of trusting the JSON field. Resolve approval permissions from an authorization policy, then invoke the existing domain operation.

Do not begin by sprinkling an `IsAdmin` Boolean through methods. Write a small policy table first:

| Caller situation | Requested action | Proposed result |
| --- | --- | --- |
| No identity | Approve offer | Authentication failure |
| Authenticated, no tenant membership | Read tenant plan | Reject before returning resource data |
| Tenant member, no Finance permission | Finance approval | Authorization failure |
| Finance permission, stale version | Finance approval | Concurrency rejection |
| Both permissions, same actor already approved | Other approval role | Domain separation-of-duties rejection |

Choose and document disclosure policy for unauthorized versus nonexistent resources. Avoid accidentally revealing foreign resource existence through response differences. Tests should cover reads and writes; a read-only tenant test cannot establish mutation isolation.

## A route can overstate a boundary

[PayrollEndpoints](../../src/GlobeHire.Api/Payroll/PayrollEndpoints.cs) exposes a client-shaped route but calculates a preview from request values. It does not resolve the submitted employment ID through tenant-owned persisted state. That may be acceptable for a calculator, but it must not be described as an authorized payroll run or proof of employment provenance.

In a proposed saved-payroll workflow, load employment using the authenticated tenant, derive authoritative compensation and eligibility from owned records, and define which user-supplied adjustments are allowed. Do not trust a foreign identifier simply because the request route includes a client string.

## Data boundaries beyond authorization

[WebhookSubscription.Create](../../src/GlobeHire.Domain/Integrations/IntegrationModels.cs) checks for an absolute HTTPS URL. It does not implement a complete outbound network policy. The current validation endpoint sends no request. If you build a sender, destination validation, redirects, secret handling, and network restrictions become real design work; HTTPS alone does not establish destination safety.

[ApiExceptionHandler](../../src/GlobeHire.Api/Errors/ApiExceptionHandler.cs) logs business-rule codes and trace IDs. Preserve that narrow diagnostic purpose when adding telemetry. Do not log entire hire-case or payroll payloads simply to make debugging easier. See the existing [threat model](../../docs/security/THREAT-MODEL.md) for repository context.

## Practice and answer notes

**Exercise:** annotate an approval request with “untrusted input,” “verified identity,” “ownership lookup,” and “business invariant.” Mark missing steps explicitly. Produce five adversarial test cases before implementing authentication.

**Question:** does changing a lookup to accept only `offerId` simplify the design safely? **Answer note:** it removes an explicit tenant boundary from the port. If a global lookup is needed, make its exceptional authority and callers explicit rather than weakening ordinary tenant operations.

**Question:** does rejecting an undefined enum value establish approval authorization? **Answer note:** it improves input and domain validity. Permission still requires trusted identity and an authorization decision.

**Evidence of progress:** explain both the protection a check provides and the exact assumption it depends on. Avoid statements such as “tenant security is done” after one successful lookup regression.

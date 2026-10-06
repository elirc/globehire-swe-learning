# Astra improvement report

> **Status note (2026-10-06):** this is a frozen record of the 2026-09-07 session, kept as written. Re-checked against the current tree: the 82-case breakdown (Domain 45, Application 4, API 30, Architecture 3) still matches the `[Fact]`/`[InlineData]` count in `tests/`, and the four `VersionPrecondition.Parse` call sites and both `Enum.IsDefined` guards are present. The studio figures below (sixteen checkpoints, 37 resources) were superseded by the later [upskilling review](UPSKILLING-REVIEW.md); the studio now has twenty checkpoints and 43 resources. `check-docs.py` needs a Python 3 interpreter, and `verify-studio.cjs` needs Playwright. Neither ships with the repository.

This records the original enhancement and its checks. The later [upskilling review](UPSKILLING-REVIEW.md) revises the learning path for a beginner who needs help reading C# and writing tests; use that report for the current companion's behavior.

Date: 2026-09-07. Scope: make this C#/.NET teaching repository more useful for progressing from junior implementation skills to independent feature delivery and senior engineering judgment.

## What changed for the learner

The [learning studio](index.html) is a new offline browser companion. It provides four growth stages, sixteen evidence checkpoints, a searchable catalog of 37 resources, and a personal notebook. Progress survives reloads when browser storage is available. Versioned JSON export/import supports backups and moving between browser profiles; imports are validated and require confirmation before replacement. Storage failures are visible and leave the current session usable.

The interface works without a server, dependencies, external fonts, or a running API. It includes responsive layouts, labeled form controls, keyboard focus styles, a skip link, status announcements, and reduced-motion support. Markdown source documents remain accessible independently of JavaScript.

The [curriculum](curriculum/README.md) adds six documents with a ten-capability self-assessment, a four-stage roadmap, eight deliberate-practice labs, three capstone tracks, and review/reflection templates. Every stage asks for observable evidence: a test, failure timeline, reviewed change, defended decision, or recovery exercise. Suggested session counts are planning aids, not promises about promotion.

Seven [engineering chapters](README.md#engineering-notes) explain the actual repository through code links, worked examples, questions, answer notes, and extension exercises. Topics cover request tracing, domain modeling, test selection, tenant/authority boundaries, concurrency and replay, persistence and delivery, and observability/system design. Together the curriculum and engineering chapters add more than 12,000 words of study material.

The root [README](../README.md) and [learner guide](../LEARNER-GUIDE.md) now point to this companion. The [setup guide](SETUP.md) gives a first useful test experiment and troubleshooting steps. A dependency-free [documentation checker](check-docs.py) checks local link targets and checkpoint identifiers; an optional [browser regression script](verify-studio.cjs) exercises stateful study and backup flows.

## Application behavior improved

### Invalid approval roles cannot enter the aggregate

Previously, parsing an enum from a string could accept an undefined numeric value such as `"99"`. The endpoint could pass that value into the offer aggregate, which would record the approval and increment its version.

[OfferEndpoints](../src/GlobeHire.Api/Offers/OfferEndpoints.cs) now verifies that the parsed role is defined, and [EmploymentOffer](../src/GlobeHire.Domain/Offers/EmploymentOffer.cs) independently protects the domain invariant. Invalid roles produce the existing `approval.role_invalid` business error; the API maps it to `422` Problem Details. Domain regressions verify that rejection leaves approvals, status, and version unchanged and that a valid approval still works afterwards.

This is value validation. The caller's actor and role still do not come from an authenticated identity; real authorization remains a separate missing capability.

Regression evidence lives in [EmploymentOfferTests](../tests/GlobeHire.Domain.Tests/Offers/EmploymentOfferTests.cs) and [OfferApiTests](../tests/GlobeHire.Api.Tests/Offers/OfferApiTests.cs).

### Version preconditions have one consistent parser

The duplicated `If-Match` parsers in hire-case and offer endpoints were replaced by [VersionPrecondition](../src/GlobeHire.Api/Concurrency/VersionPrecondition.cs). It accepts one positive 32-bit integer, either bare for existing clients or enclosed by one pair of quotes. It rejects zero, negatives, explicit signs, overflow, malformed/nested quotes, whitespace inside quotes, weak tags, wildcards, and lists.

Invalid input consistently produces `concurrency.if_match_required` through the existing `422` business-error contract. Four routes share the parser: completing an onboarding task, submitting a hire case, approving an offer, and issuing a contract. This is the repository's restricted numeric-version convention, not a full implementation of every HTTP `If-Match` form.

The parser does not make repository operations atomic. Offers already use a repository mutation lock; hire-case lookup-then-mutate still needs a separate concurrency improvement. The new material makes the limits of process-local locks and mutable response objects explicit.

[VersionPreconditionApiTests](../tests/GlobeHire.Api.Tests/Concurrency/VersionPreconditionApiTests.cs) exercises invalid and valid header forms across all four routes. The [API guide](../docs/integrations/API-GUIDE.md) now documents the supported forms and stable error codes.

## Validation

| Check | Result |
| --- | --- |
| Documentation targets | Passed: 266 local links across 18 Markdown files and the studio, with sixteen unique checkpoint IDs |
| JavaScript syntax | Passed: `node --check` for both the studio and browser verifier |
| Browser regressions | Passed with exit 0 in headless Chromium, offline, using the local HTML file |
| Browser coverage | Catalog/search/filter; checklist and notebook reload; export contents; confirmed/canceled imports; invalid schema, malformed JSON, and oversized files; stale-tab protection; preservation of corrupt/future-version data; unavailable-storage export; 390-pixel viewport with no horizontal overflow |
| Visual review | Inspected the rendered desktop studio; checked responsive layout in browser automation |
| Whitespace diff | `git diff --check` passed |
| Locked dependency restore | Passed for all nine .NET projects using the repository's pinned SDK |
| Release build | Passed all nine projects with zero warnings and zero errors; reported elapsed time 14m 26s on this busy host |
| Full .NET test suite | Passed with exit 0: 82 passed, zero failed, zero skipped — Domain 45, Application 4, Architecture 3, API 30 |
| C# whitespace | Scoped verification passed with exit 0 for all seven changed/new C# files |

The browser checker tests observable state and recovery behavior. It does not prove simultaneous cross-tab atomicity, certify accessibility, or evaluate teaching effectiveness. The local-link check validates destinations, not external URLs or Markdown fragment anchors.

The C# changes add 24 parameterized regression cases (two domain and twenty-two API) to the existing 58 cases. Header cases exercise all four affected mutation routes. The full test command was `dotnet test GlobeHire.slnx --configuration Release --no-build --no-restore` after the successful Release build.

The initial full-solution formatter encountered checkout-wide CRLF/LF diagnostics and was interrupted. After line-ending normalization, scoped whitespace verification passed; the Release build passed the configured compiler/analyzer checks. A full solution analyzer-format pass and dependency vulnerability audit were not rerun, and are not claimed as passing checks for this session.

The machine initially had no `dotnet` on PATH. The pinned .NET 10.0.302 SDK was installed into a task-specific temporary directory using Microsoft's install script; the repository SDK pin and machine-wide PATH were not changed. Optional Playwright tooling was also installed outside the repository. Neither is needed to open the learning studio.

## Files and collaboration

Three Astra subagents worked in parallel: one owned `curriculum/`, one owned `engineering/`, and one owned the API/domain fixes and focused regression tests. The primary agent built the learning studio, integrated navigation and setup documentation, and performed companion validation and final review.

New study material and this report live in `astra docs/`. Runtime changes are limited to approval-role validation and shared version parsing, with corresponding tests. No dependency or SDK version change is required by the new companion.

Validation exposed a Windows checkout mismatch: Git's automatic CRLF conversion conflicted with the existing LF rule in `.editorconfig`. C# working copies were normalized without semantic changes, and [.gitattributes](../.gitattributes) now preserves LF for C# files on future checkouts.

## Boundaries and next work

The app remains a fictional teaching service with volatile in-memory storage and no real authentication. The labs propose durable database adapters, stronger replay semantics, authenticated authority, delivery workers, crash recovery, load experiments, and operational ownership; those systems have not been added by writing the exercises. Keep the existing [production-readiness assessment](../docs/quality/PRODUCTION-READINESS.md) as the operational baseline.

Start with the [assessment](curriculum/skills-assessment.md), then select one lab that targets a gap. Save the test evidence and review feedback in the notebook. Progress means explaining and defending a change under new questions, not simply finishing the reading list.

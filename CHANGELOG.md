# Changelog

## Unreleased (after v1.0.0)

- Approval roles must be defined `ApprovalRole` values at both the endpoint and the `EmploymentOffer` aggregate, so a numeric role such as `"99"` now returns 422 `approval.role_invalid`.
- One shared `VersionPrecondition` parser for the four `If-Match` routes accepts only a positive integer, bare or in one pair of quotes. 24 new regression cases.
- `.gitattributes` keeps `*.cs` at LF on Windows checkouts.
- Added the `astra docs/` study companion (foundations, curriculum, engineering chapters, offline studio). See `astra docs/CHANGE-REPORT.md`.

## v1.0.0 — 2026-07-15

- Completed the fifteen-sprint business-logic and API-design curriculum.
- Added contractor, employment lifecycle, tenant hardening, integration, bulk, compliance, and flaw-harvest slices.
- Added readiness/trace evidence, integration and operations guides, incident drill, production-readiness boundary, testing guide, and over-engineering review.
- Repaired the five deliberate money, temporal, tenant, concurrency, and retry flaws with regression tests.

## v0.5.0

- Delivered workforce planning through employment activation across Sprints 1–5.


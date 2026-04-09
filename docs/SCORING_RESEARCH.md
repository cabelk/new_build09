Scoring research and external metrics
-----------------------------------

This file lists scoring systems and metrics considered for the app and for LOM evaluation.

App scoring candidate sources:
- Web Vitals (LCP, FID/INP, CLS) — measure user-perceived performance
- Accessibility (WCAG) automated checks — axe-core audits
- Test coverage (unit/integration) — percentage of statements/branches
- Security SAST score — e.g., results from Semgrep or Snyk
- Maintainability (static analysis) — complexity, lint warnings

LOM (governance) scoring candidate sources:
- Evidence coverage: number of ledger entries and linked artifacts per change
- Freshness: time since last evidence append relative to activity
- Completeness: % of commits and PRs with linked ledger code_change events
- Compliance: presence of policy enforcement steps in CI

Implementation note:
- For initial implementation we compute heuristic scores locally (presence of tests, lint config, evidence count). Later phases should integrate external services (axe-core, Lighthouse, Semgrep, Snyk) and normalize into a 0–100 scale.


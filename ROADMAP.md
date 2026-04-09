# new_build09 Roadmap (1-year, team of 20)

Phase 0 — Foundation (0–1 month)
- Project scaffolding, CI, linting, tests, README, work boundaries (done)
- Basic server, client, scorecard, LOM ledger integration (local-only)

Phase 1 — Core features (1–3 months)
- Grant CRUD, user auth, multi-tenant orgs, role-based access
- Rich client UI, responsive design, accessibility
- Persistent production-grade DB (Postgres), migrations
- Integration tests and E2E harness

Phase 2 — Reliability & Security (3–6 months)
- Automated security scanning (SAST/DAST), dependency monitoring
- Rate limiting, observability, logging, alerts
- CI gates and policy enforcement with LOM evidence checks

Phase 3 — Scale & Ops (6–12 months)
- Horizontal scaling, caching, background jobs, deployment pipelines
- Live metrics & dashboarding, SLOs, runbooks
- Enterprise features: SSO, SCIM, audit export, RBAC policies

Phase 4 — Maturity (9–12 months)
- Hardened multi-region deployment, disaster recovery
- Compliance certifications, penetration testing
- Long-term maintenance plan and on-call rotations

Each phase broken into 2-week sprints for a 20-person cross-functional team.

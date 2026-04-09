# new_build09

Minimal app scaffold exported from the monorepo.

Quickstart

- Install dependencies: `npm ci`
- Run locally: `npm start` (server on http://localhost:4000)
- Run smoke: `npm run smoke`
- Run LOM activation locally (monorepo): `npm run lom:run`

Notes

- This repository intentionally keeps `lom/` out of source control; the runtime reads a local `lom/runtime/ledger` path for evidence persistence during development.
- CI enforces that `lom/` is not tracked and provides a temporary mock ledger for smoke tests.

Contributing

- Create feature branches and open a PR against `main`.
- The repo has branch protection on `main` — force pushes and deletions are disallowed.
# new_build09 — Grant Tracker (scaffold)

Quick start:

```bash
cd new_build09
npm install
npm run smoke
```

This scaffold includes a simple server (`server/index.js`), a static client with a floating scorecard (`client/`), and a smoke test that exercises `/api/score` and `/api/evidence`.

LOM notes: evidence ledger writes to `lom/runtime/ledger/ledger.jsonl` (local-only) and `lom/` must remain untracked in the app repo.

# new_build09 — Grant Tracker (scaffold)

Quick start:

```bash
cd new_build09
npm install
npm run smoke
```

This scaffold includes a simple server (`server/index.js`), a static client with a floating scorecard (`client/`), and a smoke test that exercises `/api/score` and `/api/evidence`.

LOM notes: evidence ledger writes to `lom/runtime/ledger/ledger.jsonl` (local-only) and `lom/` must remain untracked in the app repo.

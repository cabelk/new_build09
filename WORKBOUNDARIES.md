Work Boundaries for new_build09
--------------------------------

- This repository `new_build09` is the canonical project for the Grant Tracker app.
- Do NOT use, import, vendor, copy, or reference code from any other `new_build*` or `codebase*` folders in the monorepo.
- Governance artifacts in `lom/` remain local-only and must not be committed. CI will mock any required `lom/` runtime files.
- All feature development, tests, and docs for the Grant Tracker MUST live inside `new_build09/`.

If you need shared libraries, extract them into a dedicated package and import via a proper package dependency.

# Feature Trail

## Dummy students — 2026-09-10

- Requested: add dummy students.
- Scope: `backend/scripts/seed-dummy-demo-data.js` only.
- Safety: additive and idempotent; no reset or deletion.
- Test checklist:
  - Run seed once; expect 10 new students.
  - Run seed again; expect all students skipped and no duplicates.
  - Verify user and intern-profile counts.
  - Confirm frontend/backend listeners remain active.
- Rollback: delete records for `aanya.shah@example.com` through `neil.dsouza@example.com`; revert fixture additions.

### Verification

- First seed: 10 students and 10 applications created.
- Second seed: 0 records created; all 20 demo candidates skipped.
- `node --check scripts/seed-dummy-demo-data.js`: passed.
- Database: 43 users, 26 students, 9 companies, 23 postings, 24 applications.
- Added cohort query: 10/10 profiles found.
- Runtime: MongoDB `27017`, backend `5000`, frontend `3000` listening.

## Hide confidence diagnostics — 2026-09-10

- Requested: hide screenshot-marked confidence banner.
- Scope: resume intelligence, skill-gap analysis, aptitude result views.
- Invariant: score and validation pipelines remain unchanged; only rendering removed.
- Test checklist: type-check, unit tests, search for remaining call sites, browser inspection.
- Rollback: restore `AiConfidenceBadge` imports and JSX blocks.

### Verification

- `npx tsc --noEmit`: passed (`0`).
- `npx vitest run`: 8 files, 97 tests passed.
- JSX/import search: no `AiConfidenceBadge` call sites remain.
- Diff review: three intended components only; validation pipelines untouched.
- Runtime remains active; Next.js hot reload applies change.

## NovaTech recruitment fixtures — 2026-09-10

- Requested: more NovaTech internships and dummy candidates associated with NovaTech.
- Scope: execute existing `backend/scripts/seed-novatech-testdata.js`; no source edit.
- Safety: additive/idempotent; verified NovaTech required; no collection reset.
- Test checklist:
  - Run script and capture summary.
  - Verify NovaTech posting and application counts.
  - Verify 100 script candidate profiles exist.
  - Run script again; expect internships/candidates/applications skipped.
  - Confirm backend/frontend/MongoDB listeners remain active.
- Rollback: targeted deletion by script email range, linked profile/application IDs, and script role catalogue; never reset database.

### Verification

- Seed result: 20 internships, 100 candidates, and 100 NovaTech applications created.
- NovaTech totals: 22 postings and 103 applications, including prior records.
- Script cohort: 100 `@studentmail.example` users, 100 profiles, 100 NovaTech applications.
- Database totals: 126 students, 43 postings, 124 applications.
- Runtime: MongoDB `27017`, backend `5000`, frontend `3000` listening.
- Rerun caveat: candidate/posting creation is idempotent, but randomized application targeting can create another application for an existing candidate. Do not rerun without fixing target determinism.

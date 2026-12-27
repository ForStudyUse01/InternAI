# Handover

- Status: complete — NovaTech populated with 20 additional internships and 100 linked dummy candidates/applications.
- Next exact action: refresh NovaTech recruiter dashboard and inspect postings/candidate pipeline.
- Blockers: `RTK.md`, `handover/README.md`, `handover/Architecture.md`, and `handover/Constraints.md` absent.
- Tests: exact MongoDB counts verified; MongoDB/backend/frontend listeners active.
- Rollback: targeted removal of `@studentmail.example` users, linked profiles/applications, and script-defined NovaTech roles.
- Model: Codex GPT-5.
- Date: 2026-09-10.
- Repo: project root (`Major Project - 0001`).
- Branch: `Changed-10`.
- Commit: none.

## 2026-12-26: pushed to GitHub, not yet live
- Repo/branch/commit: `kirti-vispute/ai-internship-platform`, `Changed-10`, 848731a. Model: Claude Sonnet 5.6.
- Tests: backend jest 183/183, frontend vitest 130/130, tsc clean, `next build` compiles. Browser suite not rerun.
- Not live: production builds from `main`, which has its own newer redesign; a merge currently has 86 conflicting files.
- Blocker: `npm run build` fails on `Changed-10` in the deployment guard (`ai.skill-gap-confidence`, `ai.hiring-engine`; both fail on aba702e too). `main` no longer has that prebuild step. Vercel preview for 848731a failed; its log was not read.
- Next action: owner decides whose design goes live (teammate's on `main`, or this one).
- Rollback: `git revert 848731a` on `Changed-10`. `main` and the live site are unchanged.

## 2026-12-27: new features ported onto main (redesign left out)
- Branch: `linkedin-chat-and-resume-parser` (from `main` db7d03e). Commits: 03d3e84 resume-parser fix, d978633 LinkedIn chatbot; either can be taken alone. Model: Claude Sonnet 5.6.
- Tests: backend jest 397/397. Frontend tsc clean, vitest 240/240, `npm run build` passes. One browser smoke run of the chatbot with live LinkedIn results.
- Overlap: `main` already has a LinkedIn hiring-post chat under AI Job Agent; this adds a job-listing chat under AI Assistance. Owner to decide keep, merge or drop.
- To go live: merge to `main`; optional `GOOGLE_AI_API_KEY` on the backend (keyword rules without it).
- Rollback: delete the branch; `main` is untouched.
- 2026-12-27: PR 8 (both commits into `main`) opened; Vercel checks pass, mergeable, not merged.

## 2026-12-27: moved to ForStudyUse01/InternAI (supersedes the push entries above)
- The owner's repo is `ForStudyUse01/InternAI`, not `kirti-vispute/ai-internship-platform`.
- Pushed: branch `redesign-and-job-finder` (current code without uploaded files), on top of InternAI `main` 94b1493, then put on `main` the same day (rollback: revert to 94b1493).
- Removed from the other repo: PR 8 closed, branch `linkedin-chat-and-resume-parser` deleted, `Changed-10` reset to aba702e. GitHub still keeps the closed PR and its commits.
- Local only: branches `Changed-10` and `linkedin-chat-and-resume-parser` still hold the original commits.
- Caution: local remote `origin` still points to the other repo. Push to the `internai` remote.

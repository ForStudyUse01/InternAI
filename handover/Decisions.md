# Decisions

## 2026-10-24 — Interview room: device selectors overlapped the call buttons (B-005)

- Intent: in the live room, Microphone/Camera/Speaker dropdowns and the "Microphone live" badge painted over the Mute / Video / Share / Raise-hand buttons.
- Evidence: in `interview-room-shell.tsx` the video grid had `h-full min-h-[420px]` inside a `flex-1` box, with `InterviewAudioControls` as the next sibling; the grid filled the whole box so the selectors overflowed onto the button bar below.
- Decision: make the box a flex column, grid `flex-1 min-h-[320px]`, selectors `shrink-0` below it. CSS-only; no logic change.
- Alternative: absolute-position the selectors. Rejected: fragile on small screens.
- Not verified in browser (needs a live room with two logins); `tsc` passes.
- Rollback: restore `relative flex-1 p-4` / `grid h-full min-h-[420px]` and drop `w-full shrink-0` in `interview-audio-controls.tsx`.

## 2026-10-24 — Concept-level code comments on core files (comments only)

- Intent: user asked to "add comments to all main concept of the code" (viva/faculty review, readability). Scope not narrowed, so read as: explain the core concepts, not every file.
- Evidence: backend/frontend already carry many "why" comments (app.js, auth.middleware.js); gaps are in the resume pipeline, scoring, pipeline/ranking, cache fallback, storage fallback, sockets, frontend api-client/session/skill-gap engine and dashboard components.
- Decision: add full-line `//` comments (explain why: order, invariants, security boundary, fallback, side effect) above existing code in the in-scope files only. No code, whitespace, rename, dependency or test change. Inserted with a script that keeps each file's EOL/BOM; verified by diffing against the pre-edit copy and requiring every added line to be a comment and zero removed lines.
- Deferred (another session is editing): `resume-structured-parser.service.js`, `profile-sync.service.js` if touched, `intern-resume-panel.tsx` (projects card). Not commented now.
- Alternative: comment every file. Rejected: noise, huge diff, conflicts with parallel sessions.
- Trade-off: comments can go stale; kept to stable concepts, not line-by-line narration.
- Test checklist: `git diff` comment-only check; backend `node -e "require('./src/app')"`; frontend `npx tsc --noEmit`; `npx vitest run` (8 files / 97 tests before).
- Rollback: `git checkout -- <file>` for clean files; dirty files (skill-normalizer, interview-room.service, resume-intelligence-dashboard, homepage-sections) have pre-edit copies in the session scratchpad and the comment lines are removable by deleting added `//` lines.

## 2026-10-24 — Interview link opened early: wait screen instead of dead-end error (B-004)

- Intent: pasting a copied interview link showed only "Interview not open yet" with no time or way forward.
- Evidence: `interview-room.service.js` rejects join/details before `scheduledTime - 15 min` (EARLY_JOIN_MINUTES) with a plain 403; `interview-room-shell.tsx` renders it as a static error card. The 15-minute rule itself is intended product behaviour (comment in `interview-join.ts`, UI hints "Join opens in ...").
- Decision: keep the rule. Backend returns `code: ROOM_NOT_OPEN` plus `details {scheduledTime, opensAt}` on that 403. Room page shows scheduled time and a live countdown, and retries the join itself at `opensAt` (every 30 s if no time is given).
- Alternative: let people into the room any time. Rejected: changes access policy and security window, not asked for.
- Trade-off: person must keep tab open; message text unchanged so `classifyInterviewJoinError` still matches.
- Rollback: revert `roomNotOpenError` in `interview-room.service.js` and the `waitInfo`/`waitNow` additions in `interview-room-shell.tsx`.

## 2026-10-24 — Fix structured resume parser (B-003)

- Intent: uploaded PDF resume is parsed wrongly: contact line becomes the only project, projects/experience/education/skills mis-split, phone has glued country code. User wants parsing "100% proper".
- Evidence: ran real `parseResumeFile` + `structuredResumeParse` on 5 "Computer Engineering" PDFs and the "Information Technology" PDF (read-only scripts in session scratchpad). Root causes, all in `backend/src/modules/students/services/resume-structured-parser.service.js`: (1) `classifyLineStrong` sends the contact line (link + >8 other chars) to `projects`; (2) `detectSection` uses `includes(label)` + Title Case heading rule, so "InternAI | AI-Powered Internship Platform" is read as the Experience heading and swallows later projects; (3) `splitBlocks` title regex has no `|`, so `Title | Tagline` lines never start a block; (4) experience split ignores em/en dash and month-name ranges; (5) education ignores dash-separated "Institution - Degree" lines; (6) skills limited to `KNOWN_SKILLS`, split on `( ) /` breaks "Data Structures & Algorithms (DSA)", wrong casing; (7) `extractMobile` returns `919123456780`, but signup stores 10 digits; (8) summary filter drops lines containing the word "project" and nothing detects a summary without a heading. Frontend `getKeyHighlights` splits descriptions on every `-`, cutting phone numbers and "Vision-Language".
- Decision: fix the parser in place; keep output shape (same keys, arrays of objects) and add only `tagline`. Narrow frontend edit in `intern-resume-panel.tsx` only: highlight split on bullet/newline/spaced dash, show any skill category the backend returns, show project tagline. Add display/alias entries for new skills in shared `skill-normalizer.js` (map entries only).
- Alternative: LLM extraction (Gemini/Groq). Rejected: non-deterministic, key not configured (`groq:false`), scorer/tests expect deterministic parser.
- Trade-off: heuristic parser; fixture tests pin both resume layouts. Other layouts still best-effort.
- Rollback: `git checkout` the four files below (parser, skill-normalizer, intern-resume-panel, new test); no data migration. Profiles already parsed keep old data until resume is re-uploaded.

## 2026-10-24 — Show target-role dropdown on Resume Intelligence page

- Intent: with "Generic role comparison" selected, user cannot choose a generic role (Full Stack, AI/ML, etc.); no second dropdown appears.
- Evidence: `resume-intelligence-dashboard.tsx` renders `SkillGapAnalysisPanel` with `showRoleSelector={false}` and renders no selector of its own; `skill-gap/page.tsx` leaves the selector on (default true), so only the Skill Gap page has one. `targetRole` state and `onTargetRoleChange` wiring (page -> `/api/intern/resume/score?targetRole=`) already exist but have no UI. Options come from `TARGET_ROLE_OPTIONS` (10 roles).
- Decision: add a role `<select>` in the "Resume Intelligence" header, right-aligned, shown only when no internship is selected (role is meaningless against a specific posting). Keep panel selector hidden to avoid two dropdowns on one page.
- Alternative: flip `showRoleSelector` to true. Rejected: selector would sit in the middle of the page under score cards, far from the Generic role picker, and score above would not visibly belong to it.
- Trade-off: one new control in header; no API or data change.
- Rollback: remove the `<select>` block and `TARGET_ROLE_OPTIONS` import from `resume-intelligence-dashboard.tsx`.

## 2026-10-24 — Reword homepage hero headline without "AI-Powered"

- Intent: user wants the hero headline rephrased so it no longer says "AI-Powered".
- Evidence: single occurrence in `frontend/components/home/v2/homepage-sections.tsx` (h1 in hero); `.hp-hero-headline-accent` colours the highlighted span. No tests or other source reference the headline text. `BRAND_TAGLINE` ("Connecting Skills to Success") is unaffected.
- Decision: headline becomes "The Platform Connecting Talented Interns with Forward-Thinking Companies" (user's wording, second revision; first draft was "...Where Talented Interns Meet..."). Accent moved to "Talented Interns" so the highlight style is kept.
- Alternative: "The Smarter Way to Connect Talented Interns with Forward-Thinking Companies". Rejected: longer, wraps to more lines at hero font size.
- Out of scope, left unchanged: "AI-powered" in three dashboard strings and the primary tagline in `docs/INTERNAI_BRAND.md`; user named only the hero headline.
- Trade-off: copy no longer advertises AI in the first line; AI still described elsewhere on the page.
- Rollback: restore the original two JSX lines (`The <span ...>AI-Powered</span> Platform` / `Connecting Talented Interns with Forward-Thinking Companies`).

## 2026-09-10 — Expand dummy student cohort

- Intent: populate student and recruiter candidate screens with broader demo data.
- Evidence: database has 16 candidate profiles; demo seed defines 10 named candidates.
- Decision: add 10 distinct student fixtures to existing idempotent seed script.
- Alternative: run reset seed. Rejected because it deletes current database.
- Trade-off: more realistic demos; larger local fixture set.
- Rollback: remove added fixture entries and delete only their ten email-linked users/profiles.

## 2026-09-10 — Hide confidence diagnostics

- Intent: remove internal confidence/debug banner shown in user-facing analysis screens.
- Evidence: screenshot text maps to `AiConfidenceBadge`; three non-compact call sites render it.
- Decision: remove all three call sites and unused imports while retaining validation computation and payloads.
- Alternative: CSS `display: none`. Rejected because hidden DOM still exposes debug trace and adds accessibility noise.
- Trade-off: cleaner interface; users no longer see confidence percentage or validator trace.
- Rollback: restore imports and JSX call sites.

## 2026-09-10 — Populate NovaTech recruitment data

- Intent: make NovaTech company dashboard show more internships and candidate pipeline data.
- Evidence: NovaTech currently has 2 postings and 3 applications; repository includes dedicated idempotent NovaTech seed script.
- Decision: execute `backend/scripts/seed-novatech-testdata.js` unchanged.
- Alternative: add ad hoc records manually. Rejected because existing script provides coherent role, profile, score, and pipeline fixtures.
- Trade-off: creates up to 20 internship roles and 100 candidate accounts/applications; local database becomes substantially larger.
- Rollback: remove only script-created users matching `@studentmail.example`, their profiles/applications, and NovaTech role titles defined by script.

## D-push-2026-12-26: publish the redesign to origin/Changed-10, not main
- Why: owner asked to deploy and push. origin/main is 11 commits ahead (another frontend redesign, job agent); Vercel production builds from main, so pushing over main would destroy teammate work.
- Do: commit to Changed-10 and push (fast-forward). Exclude uploads, presentation/poster/viva files (personal contact details), tool caches, tsbuildinfo. Replace real contact details in the parser test fixture with fictional ones.
- Test checklist: backend jest, frontend tsc, vitest, next build.
- Rollback: `git revert` the commit on Changed-10. main and the live site are not touched.

## D-readme-2026-12-27: rewrite README for the redesign and going live
- Why: owner asked for a proper README and a live site. The old one omitted the redesign and job finder, said email was optional (signup needs an OTP mail) and did not warn that `npm run seed` wipes the database.
- Do: rewrite README.md from the code; fix the email variable names in backend/.env.example (code reads EMAIL_USER / EMAIL_PASS / EMAIL_FROM, not SMTP_*). No live link until a deployment exists.
- Alternative: patch the old README. Rejected: its deployment section has no setup order.
- Test checklist: every command, path and variable name in the README matches the repo.
- Rollback: revert the commit.

## D-golive-2026-12-27: HTTPS mail path and a create-admin script
- Why: Render free blocks SMTP ports 25/465/587 (render.com/docs/free), so signup codes could never be sent. A fresh database has no admin, and `npm run seed` wipes data and sets demo passwords.
- Do: `sendEmail` uses the Brevo HTTPS API when BREVO_API_KEY is set (Gmail SMTP otherwise). `npm run create-admin` creates one admin from ADMIN_EMAIL / ADMIN_PASSWORD and refuses existing emails.
- Alternative: paid Render instance (costs money); seeding the live database (public passwords).
- Test checklist: tests/unit/mailer.test.js, tests/integration/create-admin.test.js, full backend jest, deploy guard.
- Rollback: unset BREVO_API_KEY, or revert the commit.

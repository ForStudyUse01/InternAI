# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

All of these matter equally (confirmed 2026-12-24):

- Students and interns: build a profile, upload a resume, read the score, find skill gaps, find and apply to internships, practise tests, attend interviews.
- Company owners, CEOs, HR and recruiters: publish internships, compare candidates, move them through a pipeline, schedule and run interviews, chat.
- Platform administrators: verify companies, review certifications, moderate activity, manage users.
- College examiners who see the product in a viva or demo.

## Product Purpose

InternAI is an internship recruitment and career-readiness platform. It turns resumes and profiles into structured signals, compares them with internship requirements, explains strengths and missing skills, and carries each application through one hiring workflow.

## Positioning

Numeric hiring outputs (resume score, match percentage, ranking) are deterministic and explainable. Optional language models help with text extraction or wording and never decide scores or hiring.

## Operating Context

One web app with three role dashboards, a public home page, public portfolio and company pages, and a live interview room (WebRTC and Socket.IO). Installable as a PWA with an offline page.

## Capabilities and Constraints

- Every existing page, route and function stays. The redesign changes how it looks and reads, not what it does.
- The backend API does not change.
- Next.js 15 App Router, React 19, TypeScript, Tailwind CSS.
- Ten user-selectable colour themes, each with light and dark appearance. Theme tokens are generated from `lib/theme/palettes.json` by `scripts/generate-theme-tokens.mjs`.
- Home page animations stay (starfield, scroll story, 3D preview card).
- Feature flags in `constants/featureFlags.ts` keep working.

## Brand Commitments

- Name: InternAI. Tagline: "Connecting Skills to Success". Existing logo marks in `public/brand/`.
- The result must not look AI-generated from a template, must not crowd dashboards, and must not be plain corporate.

## Evidence on Hand

- Demo data comes from `backend/scripts/seed-dummy-demo-data.js` and `backend/src/seed.js`.
- There are no real testimonials, customer logos, usage figures or predictive-accuracy benchmarks. Do not invent any.
- Contact details in the footer are placeholders.

## Product Principles

1. Show the reason behind every score.
2. One hiring journey, readable from both sides.
3. One screen, one main job; the rest is one step away.
4. Keep working when optional services are unavailable.

## Accessibility & Inclusion

WCAG AA: keyboard operation, focus management in dialogs, readable muted text in all themes, and reduced-motion support.

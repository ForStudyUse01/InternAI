# Execution Flow

## Dummy demo seeding

`backend/scripts/seed-dummy-demo-data.js` connects to MongoDB, resolves each fixture by email, creates missing `User` and `InternProfile` records, calculates resume score, and skips existing records. Company/posting/application seed flow remains unchanged.

## Confidence diagnostics

Validation remains computed in analysis pipelines and retained in result objects. Resume intelligence, skill-gap, and aptitude result components no longer render `AiConfidenceBadge`; other result rendering remains unchanged.

## Outbound mail (2026-12-27)
otp.service / notification-queue.service -> mailer.service `sendEmail` -> Brevo HTTPS API if BREVO_API_KEY is set, else Gmail SMTP (config/mailer.js).

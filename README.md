# InternAI

Internship recruitment and career-readiness platform connecting **students**, **companies / recruiters** and **platform administrators**. It parses resumes, produces explainable ATS-style scores, analyses skill gaps, matches students to internships, ranks applicants and carries each application through interviews to a final decision, all in one system.

> Design principle: numeric hiring outputs (resume score, match %, ranking) stay **deterministic and explainable**. Optional language models improve extraction and presentation only; they never decide scores or hiring outcomes.

## Features

| Role | Capabilities |
|---|---|
| Student / Intern | Profile and resume upload (PDF / DOCX / TXT), ATS-style resume score with deductions, skill-gap analysis and learning roadmap, internship recommendations, application tracking, interview rooms, chat, certifications, 3D portfolio, LinkedIn job-finder chatbot |
| Company owner / CEO / HR | Company portal, internship posting, candidate search and compare, configurable hiring-score templates, applicant pipeline, interview scheduling, analytics and PDF reports |
| Administrator | Company verification, certification review, user moderation, platform oversight |

**Across the app:** light and dark mode, a 10-colour theme picker, an animated home page and a folding sidebar in all three portals.

### LinkedIn job finder

Found under **AI Assistance** in the student portal.

1. The chat asks for your skills and what you are looking for, with options to tap.
2. Each set of answers is saved to your account, so earlier searches are kept.
3. Ask for `jobs` or `recent jobs` to get matching listings with links, taken from LinkedIn's public (signed-out) job search. No LinkedIn login is used.
4. Type `new` to start another search profile.

A free Google AI Studio key (`GOOGLE_AI_API_KEY`) lets a Gemma model understand freer wording. Without it, keyword rules are used. LinkedIn can change or rate-limit its public search at any time.

## Tech stack

| Layer | Technology |
|---|---|
| Frontend | Next.js 15 (App Router), React 19, TypeScript, Tailwind CSS, Framer Motion, GSAP, Three.js / React Three Fiber |
| Backend | Node.js 20, Express 4, Socket.IO (chat and interview signalling) |
| Database | MongoDB (Mongoose); optional PostgreSQL analytics store |
| Cache | Upstash Redis with in-memory fallback |
| AI | Groq, Hugging Face and Gemma (all optional) with local-heuristic fallback; optional Python resume scorer (`backend/scorer`) |
| Email | Gmail SMTP, or the Brevo API on hosts that block SMTP |
| Storage | Local disk or Cloudinary |
| Testing | Jest + Supertest (backend), Vitest + Testing Library and Playwright (frontend) |
| Deployment | Render (API), Vercel or Netlify (web), Docker for the backend |

## Repository structure

```
.
├── backend/                 Express API (modular monolith, see backend/ARCHITECTURE.md)
│   ├── src/
│   │   ├── app.js           Express app: middleware, health, module mounting
│   │   ├── server.js        HTTP server, MongoDB, sockets bootstrap
│   │   ├── seed.js          Database seed CLI
│   │   ├── registry/        Module registry and route mounting
│   │   ├── shared/          Shared kernel: config, db, middleware, utils, AI, cache, storage, sockets
│   │   └── modules/         Feature modules: authentication, students, companies, internships,
│   │                        applications, ats-scoring, ai, interviews, notifications, reports,
│   │                        chat, portfolio, admin, ...
│   ├── scorer/              Optional Python resume-scoring microservice
│   ├── scripts/             Admin creation, seed and verification scripts
│   ├── tests/               Jest test suites
│   ├── Dockerfile
│   └── docker-compose.yml
├── frontend/                Next.js application
│   ├── app/                 Routes: public pages, auth, dashboards (intern / company / admin),
│   │                        interview, portfolio
│   ├── components/          UI components
│   ├── lib/                 API clients, portals, themes, helpers
│   ├── public/              Static assets, PWA icons, service worker
│   ├── scripts/             Asset and data generators
│   └── tests/               Unit, integration and Playwright e2e tests
├── deployment-guard/        Pre-deploy release gate (routes, security, AI, performance checks)
├── render.yaml              Render blueprint for the API
├── netlify.toml             Netlify config for the frontend
└── package.json             Root helper scripts
```

## Getting started

### Prerequisites

- Node.js 20.x and npm
- MongoDB (local or Atlas)
- A Gmail address with an [App Password](https://myaccount.google.com/apppasswords), because signup mails a verification code
- Python 3.10+ (only for the optional resume scorer)

### 1. Backend

```bash
cd backend
cp .env.example .env        # set MONGO_URI, JWT_SECRET, EMAIL_USER, EMAIL_PASS
npm install
npm run dev                 # http://localhost:5000
```

In development, demo data is loaded automatically unless `AUTO_SEED=false`.

> **Warning:** `npm run seed` **deletes every user, profile and internship** in the database that `MONGO_URI` points to, then loads demo accounts with well-known passwords. Never run it against a live database.

### 2. Frontend

```bash
cd frontend
cp .env.example .env.local  # NEXT_PUBLIC_API_BASE_URL points at the backend
npm install
npm run dev                 # http://localhost:3000
```

### 3. Optional Python scorer

```bash
cd backend
npm run scorer:install
npm run scorer:dev          # http://localhost:5002/health
```

Then set `SCORER_ENABLED=true` and `SCORER_BASE_URL=http://localhost:5002` in `backend/.env`.

## Environment variables

### Backend (`backend/.env`)

| Variable | Needed | Purpose |
|---|---|---|
| `MONGO_URI` | Always | MongoDB connection string |
| `JWT_SECRET` | Always | Signs access tokens. Use a long random value |
| `JWT_REFRESH_SECRET` | Production | Signs refresh tokens. Falls back to `JWT_SECRET` if unset |
| `CLIENT_URL` | Production | Web address of the frontend, for CORS. Comma-separate several |
| `EMAIL_USER`, `EMAIL_PASS` | Local signup | Gmail address and App Password |
| `BREVO_API_KEY` | Hosts that block SMTP | Sends mail over HTTPS instead of Gmail SMTP |
| `EMAIL_FROM` | With Brevo | Sender address, verified in Brevo |
| `STORAGE_PROVIDER`, `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` | Production | Set the provider to `cloudinary` and fill all three credentials, otherwise files are silently kept on local disk |
| `GOOGLE_AI_API_KEY` | Optional | Gemma, for the job-finder chat |
| `GROQ_API_KEY`, `HUGGINGFACE_API_KEY` | Optional | Other AI providers |
| `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN` | Optional | Redis cache |
| `DATABASE_URL` | Optional | PostgreSQL analytics store |

Feature flags (`ENABLE_AI`, `ENABLE_CHAT`, `ENABLE_INTERVIEW_ROOMS`, ...) are listed in `backend/.env.example`.

### Frontend (`frontend/.env.local`)

`NEXT_PUBLIC_API_BASE_URL` (backend address, no trailing slash) and `NEXT_PUBLIC_SITE_URL` (this site's address).

Never commit real `.env` files; only the `*.example` templates are tracked.

## Testing

```bash
# Backend (Jest, uses an in-memory MongoDB)
cd backend && npm test

# Frontend unit / integration (Vitest)
cd frontend && npm test

# Frontend end-to-end (Playwright)
cd frontend && npm run test:e2e
```

## Going live (free tiers)

The API runs on Render, the website on Vercel and the database on MongoDB Atlas. Do the steps in this order.

1. **MongoDB Atlas:** create a free cluster and a database user with a strong password. Under *Network Access*, allow Render's outbound IP addresses (shown in the Render service under *Connect > Outbound*), or `0.0.0.0/0` to allow any address. Copy the connection string and add the database name: `.../internai?retryWrites=true&w=majority`.
2. **Cloudinary:** create a free account and copy the cloud name, API key and API secret.
3. **Brevo:** create a free account, verify one sender email address and create an API key. Render's free plan [blocks SMTP ports](https://render.com/docs/free), so Gmail SMTP does not work there. If Brevo rejects the server's IP address, review *Security > Authorised IPs*.
4. **Render:** *New > Blueprint*, choose this repository (`render.yaml` is read automatically) and fill in `MONGO_URI`, `JWT_SECRET`, `JWT_REFRESH_SECRET`, `BREVO_API_KEY`, `EMAIL_FROM` and the three Cloudinary values. Put any placeholder in `CLIENT_URL` for now and leave the optional ones empty. Check that `https://<your-api>.onrender.com/health` answers.
5. **Vercel:** import this repository, set **Root Directory** to `frontend`, set `NEXT_PUBLIC_API_BASE_URL` to the Render address and `NEXT_PUBLIC_SITE_URL` to the Vercel address, then deploy.
6. **Back on Render:** set `CLIENT_URL` to the Vercel address and redeploy.
7. **Create the administrator** from your own computer (there is no admin signup), in PowerShell:

   ```powershell
   cd backend
   npm install
   $env:MONGO_URI = "<Atlas connection string>"
   $env:ADMIN_EMAIL = "<your email>"
   $env:ADMIN_PASSWORD = "<12 or more characters>"
   npm run create-admin
   ```

Free-tier limits to expect:

- The Render service sleeps when idle, so the first request after a pause can take about a minute.
- Certificate files are still written to the server's disk and are lost on each redeploy. Resumes, photos and logos go to Cloudinary.

## Deployment tooling

- **Pre-deploy gate:** `npm run deploy:guard` (or `:frontend` / `:backend` / `:json`) runs the checks in `deployment-guard/`. It also runs before the backend starts and before the frontend builds.
- **Netlify:** `netlify.toml` (base `frontend`) can be used instead of Vercel.
- **Docker:** `backend/Dockerfile` and `backend/docker-compose.yml`.

## Security notes

- Passwords are hashed with bcrypt, and signup requires an emailed one-time code.
- Refresh tokens are stored hashed. Set `JWT_REFRESH_SECRET` so they are not signed with the access secret.
- Helmet, a CORS allow-list (production), rate limiting and Mongo query sanitisation are applied to the API.
- Uploaded files (resumes, certificates, logos) are runtime data and are not part of the repository.

## Further reading

- [`backend/ARCHITECTURE.md`](backend/ARCHITECTURE.md): module layout and API mounting
- [`backend/README.md`](backend/README.md): API route groups
- [`deployment-guard/README.md`](deployment-guard/README.md): release-gate checks

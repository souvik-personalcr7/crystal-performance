# Crystal People – Lite

AI-Powered Employee Performance Management System built for **Crystal Group** using Next.js (App Router), TypeScript, Tailwind CSS, Supabase PostgreSQL, and the Google Gemini API.

---

## Features

- **Role-Based Workspaces**:
  - **Manager Workspace (`/manager/*`)**: Team KPI cards, Recharts performance trends, searchable/filterable 20-employee directory, employee profiles, monthly review creation form with live average score calculation, AI insight generation, and review history.
  - **Employee Portal (`/employee/*`)**: Personal welcome banner, summary metrics, personal monthly Recharts analytics (Average Score, Output Quality, Attendance, Teamwork), and reverse-chronological performance timeline with strict data isolation.
- **AI-Powered Performance Insights (`/api/ai-insights`)**:
  - Server-side Google Gemini (`gemini-3.5-flash-lite`) integration with structured JSON schema output (`summary`, `strengths`, `improvements`, `recommendations`), editable by the manager before submission, with graceful fallback if AI is unavailable.
- **PostgreSQL Persistence & Integrity**:
  - Foreign key constraints, 1–5 score range validation, DB trigger for consistent `average_score`, and unique `(employee_id, review_month)` constraint preventing duplicate monthly reviews.

---

## Demo Credentials (Prototype Only)

| Role | Email | Password | Mapped Employee |
| :--- | :--- | :--- | :--- |
| **Manager** | `manager@crystal.com` | `manager123` | All 20 employees |
| **Employee 1** | `employee1@crystal.com` | `employee123` | `EMP001` (Aarav Mehta) |
| **Employee 2** | `employee2@crystal.com` | `employee123` | `EMP002` (Elena Rostova) |

> **Security Notice:** Hardcoded demo credentials are included solely for prototype evaluation and are **not suitable for production**. See [TECHNICAL_DOCS.md](./TECHNICAL_DOCS.md) and `supabase/schema.sql` for the Supabase Auth + Row Level Security (RLS) production migration plan.

---

## Prerequisites

- Node.js 20+ (tested on Node 24)
- A [Supabase](https://supabase.com) project
- A [Google AI Studio / Gemini API](https://aistudio.google.com/) key

---

## 1. Local Development Setup

```bash
# Install dependencies
npm install

# Copy environment template
cp .env.example .env.local
```

Populate `.env.local`:

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project-id.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-supabase-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-supabase-service-role-key
GEMINI_API_KEY=your-gemini-api-key
SESSION_SECRET=replace-with-a-random-32-char-secret
```

Generate a strong `SESSION_SECRET` (for example with `openssl rand -hex 32` or PowerShell `[Convert]::ToBase64String((1..32 | % { Get-Random -Max 256 }))`).

---

## 2. Supabase Configuration

1. Create a new project in the [Supabase Dashboard](https://supabase.com/dashboard).
2. Open **Project Settings → API** and copy:
   - **Project URL** → `NEXT_PUBLIC_SUPABASE_URL`
   - **anon public key** → `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - **service_role secret key** → `SUPABASE_SERVICE_ROLE_KEY` (server-only; never expose with `NEXT_PUBLIC_`)
3. Open **SQL Editor → New Query**:
   - Paste and execute [`supabase/schema.sql`](./supabase/schema.sql) to create `employees`, `reviews`, constraints, indexes, and the `average_score` trigger.
   - Paste and execute [`supabase/seed.sql`](./supabase/seed.sql) to insert 20 sample employees (`EMP001`–`EMP020`) and realistic monthly reviews.

---

## 3. Google Gemini API Setup

1. Visit [Google AI Studio](https://aistudio.google.com/apikey) and generate an API key.
2. Add it to `GEMINI_API_KEY` in `.env.local`.
3. `src/lib/ai/gemini.ts` executes exclusively on the server inside `POST /api/ai-insights` using `@google/genai` with structured JSON output validated by Zod.
4. If `GEMINI_API_KEY` is missing or the API fails, the manager can still submit performance reviews normally without AI insights.

---

## 4. Run Locally

```bash
npm run dev
```

Visit [http://localhost:3000](http://localhost:3000) (redirects automatically to `/login`).

---

## 5. Vercel Deployment

1. Push this repository to GitHub / GitLab / Bitbucket.
2. Import the repository in [Vercel](https://vercel.com/new).
3. In **Project Settings → Environment Variables**, add all five variables from `.env.example` (`NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `GEMINI_API_KEY`, `SESSION_SECRET`) for Production and Preview environments.
4. Deploy. `next build` requires no manual build flags.
5. After deployment, verify `/login`, Manager review submission, Supabase persistence, Gemini AI insight generation, and Employee dashboard isolation.

---

## Project Structure

```text
src/
├── proxy.ts                        # Next.js 16 route protection & role redirection
├── app/
│   ├── login/page.tsx              # Public login page
│   ├── manager/                    # Manager dashboard, employees, reviews
│   ├── employee/                   # Employee dashboard & performance history
│   └── api/                        # auth/login, auth/logout, ai-insights, reviews
├── components/
│   ├── auth/                       # Login form + demo quick fill
│   ├── charts/                     # Recharts visualizations
│   ├── employees/                  # Searchable/filterable directory table
│   ├── layout/                     # Responsive AppShell & SetupBanner
│   ├── performance/                # Review timeline & AI insight cards
│   ├── reviews/                    # Interactive 1-5 review form & table
│   └── ui/                         # Reusable UI primitives
└── lib/
    ├── ai/gemini.ts                # Server-only Gemini structured output client
    ├── auth/                       # HMAC-SHA256 session tokens & server guards
    ├── data/performance.ts         # Server-only Supabase query functions
    ├── supabase/                   # Server & browser Supabase clients
    └── validations/schemas.ts      # Shared Zod schemas
supabase/
├── schema.sql                      # PostgreSQL tables, constraints, trigger, RLS notes
└── seed.sql                        # 20 employees + sample multi-month reviews
```

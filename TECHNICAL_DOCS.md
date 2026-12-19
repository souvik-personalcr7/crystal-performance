# Crystal People – Lite: Technical Architecture & AI Documentation

## 1. System Architecture

Crystal People – Lite is built as a unified full-stack Next.js (App Router) application with strict separation between browser UI, server-side rendering, and privileged backend operations:

- **Routing & Edge Gate (`src/proxy.ts`)**: Uses Next.js 16's `proxy` convention to verify the HMAC-SHA256 signed HTTP-only cookie (`crystal_session`) before rendering `/manager/*` or `/employee/*` routes, redirecting unauthenticated users to `/login` and preventing cross-role access.
- **Server Components & Data Layer (`src/lib/data/performance.ts`)**: All dashboard queries run on the server using `server-only` modules and `SUPABASE_SERVICE_ROLE_KEY`. Employee views explicitly filter by the authenticated session's `employeeCode` and verify record ownership (`eq("employee_id", employee.id)`), ensuring employees cannot read other employees' records even via direct URL tampering.
- **Route Handlers & Validation (`src/app/api/*`)**: Every API endpoint (`POST /api/reviews`, `GET /api/reviews`, `POST /api/ai-insights`, `POST /api/auth/login`) independently verifies the session cookie, validates role authorization, and parses payloads with Zod (`src/lib/validations/schemas.ts`).

## 2. Database Design (`supabase/schema.sql`)

A normalized `employees (1) ── (Many) reviews` schema on Supabase PostgreSQL:

- **`employees`**: Stores unique `employee_code` (`EMP001`–`EMP020`), `full_name`, `email`, `department`, `designation`, and `joining_date`.
- **`reviews`**: Stores foreign key `employee_id` (`ON DELETE CASCADE`), `review_month` (`DATE`, constrained to first day of month), integer scores (`output_quality`, `attendance`, `teamwork` with `CHECK BETWEEN 1 AND 5`), computed `average_score` (`NUMERIC(3,2)` maintained by a `BEFORE INSERT OR UPDATE` trigger), `manager_comment`, and nullable AI fields (`ai_summary`, `ai_strengths`, `ai_improvements`, `ai_recommendations`).
- **Duplicate Prevention**: Enforced both in the API pre-check (HTTP `409`) and at the database layer via `CONSTRAINT uq_reviews_employee_month UNIQUE (employee_id, review_month)`.

## 3. Security Limitations & Production Migration Plan

### Prototype Limitations
- Hardcoded demo credentials (`manager@crystal.com`, `employee1@crystal.com`, `employee2@crystal.com`) are intended strictly for evaluation convenience.
- Authorization relies on an HMAC-signed HTTP-only cookie verified in Next.js `proxy.ts` and Route Handlers, with RLS enabled on Supabase tables so the public `anon` key cannot query data directly.

### Production Migration Path
1. **Supabase Auth**: Replace `demo-users.ts` with `supabase.auth.signInWithPassword` / SSO (SAML or Google Workspace OAuth).
2. **User-Employee Binding**: Add `auth_user_id UUID REFERENCES auth.users(id)` and `role` claims via Custom Access Token Hooks.
3. **Database RLS Policies**: Enable per-user `SELECT`/`INSERT` RLS policies on `employees` and `reviews` (skeleton SQL provided in `supabase/schema.sql`) so PostgreSQL enforces tenant and role isolation directly on every query.

## 4. AI Integration: Google Gemini API

- **Implementation (`src/lib/ai/gemini.ts`)**: Invoked exclusively server-side via `POST /api/ai-insights` (Manager role only). Uses `@google/genai` with `gemini-3.5-flash-lite` and `responseMimeType: "application/json"` paired with a strict OpenAPI `responseSchema`.
- **Grounding & Guardrails**: System instructions constrain the model to use **only** the employee name, review month, 1–5 dimension scores, and manager feedback—prohibiting invented achievements or unsupported judgments.
- **Validation & Resilience**: Model output is parsed and validated against `aiInsightsResponseSchema` (Zod). Managers can review and edit all generated sections before submission, and if the API key is missing or the service fails, managers can still submit reviews normally.

## 5. Future Improvements

- **Supabase Auth + Multi-Manager Scopes**: Department-level manager scoping and self-service peer/360 feedback.
- **Draft & Cycle Reminders**: Automated monthly reminder notifications and review cycle templates.
- **Exportable PDF Reports & Calibration Views**: Quarterly/annual calibration matrices and downloadable review summaries.
- **Automated Test Suite**: Playwright end-to-end tests covering role redirects, duplicate review prevention, and mocked Gemini failure fallback.

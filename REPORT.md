# Apexa AI - Full Project Report

**Project:** Apexa AI Resume Analyzer (PS-08, Timeverse Hackathon)
**Repository:** https://github.com/mohdazadchaudhary/Timevese
**Branches:** `main` (shipped) and `Azad` (working branch, kept in sync)
**Team:** Unknown Hustler - Azad, Suraj, Alka
**Last updated:** December 18, 2026

---

## 1. Overview

Apexa AI reviews a resume against a selected job role, highlights relevant skills,
scores the profile with transparent formulas, suggests improvements, and recommends
the top 3 best-fit roles that respect the user's minimum job requirements
(salary, location, hours, workload).

**Principle:** code measures, AI explains. Scores are deterministic; the LLM only
parses, rewrites and explains.

**Stack:** Next.js 16 (App Router, TypeScript strict), Tailwind CSS 4, shadcn-style
UI primitives, Recharts, framer-motion, Supabase (Auth, Postgres, Storage),
Zod, unpdf / mammoth, Gemini (free tier) or Ollama behind an adapter,
GitHub REST API, Jobo job API, Vitest, ESLint 9, Vercel.

---

## 2. Database (Supabase Postgres)

All tables have **Row Level Security**. Migrations live in `supabase/migrations/`.

| Table | Purpose | RLS |
|---|---|---|
| `analyses` | One row per resume analysis: file path, hash, target role, preferences, parsed resume, platform data, scores, top roles, suggestions, status, error | Owner only |
| `profiles` | User profile: full name, role (`user`/`admin`), photo, phone, location, headline, LinkedIn/GitHub/Stack Overflow/Instagram/X/website | Owner read/write; role changes by admin |
| `resume_templates` | Admin-managed resume templates (name, category, preview, JSON data, published flag, version) | Published readable by all; admins manage |
| `cover_page_templates` | Same for cover pages | Published readable by all; admins manage |
| `ai_usage_stats` | Per-call AI usage: feature, model, estimated tokens, cost | Owner rows |
| `resume_improvement_history` | Redacted original vs improved text, type | Owner rows |
| `application_activity` | Activity log (actions + metadata) | Owner rows |
| `app_settings` | Key/value application settings | Admin only |
| `llm_cache` | Durable LLM result cache (key, JSON value, expiry) | Owner rows only - cached values may contain resume-derived text |

Storage buckets: `resumes` (private, owner path policy) and `avatars` (public read,
owner write).

Migrations: `0001_platform_tables.sql`, `0002_profile_fields.sql`, `0003_llm_cache.sql`
plus the original `analyses` SQL from the docs.

---

## 3. Authentication & Authorization

- **Supabase Auth**: email + password, optional Google OAuth (button hidden until the
  provider is configured), email confirmation handling with a resend action.
- **Session handling**: `@supabase/ssr` cookie clients - browser client, server client,
  and a service-role client (`server-only` guarded) that bypasses RLS for admin work.
- **Route protection**: `src/proxy.ts` (Next 16's renamed middleware) refreshes the
  session on every request, redirects unauthenticated page visits to
  `/login?next=...`, and returns `401 {"error":...}` JSON for unauthenticated API calls.
- **Admin authorization**: `profiles.role = 'admin'` OR membership in `ADMIN_EMAILS`;
  `/admin/*` redirects non-admins; `/api/admin/*` returns `403 FORBIDDEN`.
- **Hardening**: confirm-password on signup, password policy (8+, letter + number)
  checked client and server side, security headers (`nosniff`, frame deny, referrer
  policy, permissions policy), OAuth `next` path validation (no open redirects), and
  the profile API never accepts a `role` field.

---

## 4. API Catalog

All endpoints are JSON, use the `{ error: { code, message } }` shape and require a
signed-in user unless noted.

| Route | Methods | Purpose | Notes |
|---|---|---|---|
| `/api/analyses` | POST, GET | Create an analysis (resume upload) / list history | Rate limited 5/hour; file validated by extension + magic bytes, 5 MB |
| `/api/analyses/:id` | GET, DELETE | Status, progress, report / delete analysis and stored file | Owner only (RLS) |
| `/api/analyses/:id/step` | POST | Run the next pipeline step | Step chaining keeps requests under serverless limits |
| `/api/roles` | GET | Role list (id + title) for the dropdown | |
| `/api/improve` | GET, POST | Prefill from an analysis / run the AI resume improver | Uses the open-source model by default (`RESUME_IMPROVER_PROVIDER`) |
| `/api/profile` | GET, PUT | Read / update own profile fields | Role is never settable here |
| `/api/profile/import` | POST | Extract name/phone/location/socials from an uploaded resume | Local regex, no LLM |
| `/api/profile/avatar` | POST | Upload a profile photo (PNG/JPEG/WebP, 2 MB) | Magic-byte checked |
| `/api/templates` | GET | Published resume/cover templates | |
| `/api/jobs` | GET | Live job search (`q`, `page`, `page_size`) | Jobo API, key server-side |
| `/api/admin/users` | GET, PATCH, DELETE | List users, change role, delete user | Admin only |
| `/api/admin/templates/:kind` | GET, POST | List/create resume or cover templates | Admin only |
| `/api/admin/templates/:kind/:id` | PUT, DELETE | Update/publish/delete a template | Admin only |
| `/api/admin/settings` | GET, PUT | Read/write app settings | Admin only |
| `/api/admin/analytics` | GET | Platform counters, AI usage, activity | Admin only |
| `/auth/callback` | GET | OAuth code exchange | Validates `next` |

---

## 5. External Services

| Service | Used for | Where |
|---|---|---|
| **Gemini** (`generativelanguage.googleapis.com`) | Resume JSON parsing, suggestion writing, OCR fallback, bullet refinement | `src/lib/llm/gemini.ts` |
| **Ollama** (open-source model) | Default engine for the AI resume improver; swappable via `src/lib/ai-service` | `src/lib/llm/ollama.ts` |
| **GitHub REST API** | Repos, languages, stars, recent activity, README ratio for platform evidence | `src/lib/platform/client.ts` |
| **Jobo API** (`connect.jobo.world`) | Live job postings (typed client, pagination, facets) | `src/lib/jobs/jobo.ts` |
| **Supabase** | Auth, Postgres, Storage (resumes + avatars) | `src/lib/supabase/*` |

Required env vars are documented in `.env.example` (keys themselves never committed).

---

## 6. Pipelines

**Analysis** (`src/lib/pipeline`, client-driven steps):
1. `parse` - download file → extract text (OCR fallback for scans) → redact PII →
   Gemini parse (Zod-validated, retry once, rule-based fallback) → durable cache
2. `enrich` - GitHub metrics (optional; failures never fail the analysis)
3. `score` - deterministic component scores → weighted profile fit
4. `match` - score all 10 roles → apply preferences → top 3
5. `suggest` - Gemini suggestions (capped, grounded-rewrite guard, cached)

**Improve** (`src/lib/improve`): redact → LLM audit/rewrite → Zod validate → retry once
→ grounding filter → history + usage logging.

**Scoring model** (docs/05): skills 35%, projects 20%, experience 15%, platform 15%,
keywords 10%, college 5%; platform weight is redistributed when missing.

---

## 7. Frontend

**Public**: `/` (landing), `/login` (tabs: sign in / create account, show-password,
resend confirmation), OAuth callback.

**Signed-in** (`(app)` shell with header/footer): `/analyze` (form + preferences),
`/analyses/[id]` (progress stepper → full report: gauge, skill chips, radar, donut,
keyword bars, suggestions, top-3 roles with preference table, print/PDF),
`/improve` (AI audit with copy actions), `/builder` (structured editor, ATS preview
with A4/Letter, job-match drawer, refine-for-job), `/templates`, `/history`,
`/profile` (photo, contacts, socials, resume import, theme), `/about`, `/contact`.

**Admin** (`/admin` shell): overview + analytics, users, templates, settings.

**Design system**: `docs/12-DESIGN-SYSTEM.md` - forest-green light palette, full dark
palette with toggle, IBM Plex Sans/Mono, 8px panels / 6px controls, reduced-motion
support, skip links, single focus-visible policy.

---

## 8. Work Log (chronological)

**Agent (SubQ) work:**
- Imported the full spec set (README, AGENTS.md, docs 01-11, agent workflow, task board) and pushed it
- C0: Next.js 16 + Tailwind 4 + Vitest + ESLint 9 + CI workflow + folder layout
- C1: Supabase clients, login, route protection (proxy), typed `analyses` repository, live RLS test (AC-09)
- C2: 10-role knowledge base with Zod validation, weights, synonyms, college tiers, `/api/roles`
- C3: PDF/DOCX extraction, magic-byte validation, normalisation, scan detection, OCR hook
- C4: PII redaction, Gemini/Ollama adapter, schema-checked parser with retry + fallback (AC-08)
- C5: all scoring components, weight redistribution, worked example = 66 (AC-02, AC-07)
- C6: preferences, must-have exclusion, 0.8/0.2 ranking, top-3 fallback (AC-04, AC-05, IT-06)
- C8: capped suggestions with grounded-rewrite guard (IT-08)
- C9: analysis API, step runner, rate limiting, error mapping, live integration tests
- C7: GitHub enrichment step
- C10/C11: form, polling stepper, full report UI
- C12: history page, print/PDF export, security checklist
- PRD/SRS documents imported from `docs/submission/`
- Design tokens aligned to the design spec, dark mode, login tabs, profile editor,
  mobile overflow fixes, reduced-motion + skip links + focus policy, copy buttons
- Durable Postgres LLM cache + role-data provenance and Adzuna verifier
- Jobo job-search client and `/api/jobs`

**Parallel agent / user edits (included in the same commits):**
- Green design system and full page refresh (header/footer, cards, badges, dialogs)
- Improve feature (`/improve` page, `ResumeImprover`, `lib/improve`, refine-bullet API)
- Resume builder suite (`ResumeEditor`, `AtsResumePreview`, `AtsScoreDrawer`, `lib/resume`)
- Motion system (`lib/motion/*`, reveal/tilt-card components, transitions)
- Vendored transition skills under `.agents/`

All work is merged to `main` through pull requests #1 to #24.

---

## 9. Quality Checks

- **Tests:** 148 passing across 18 files (unit + live Supabase integration: RLS,
  full pipeline, LLM-down fallback, rate limit, prompt injection)
- **Lint:** clean (vendored `.agents/` skill assets excluded)
- **Typecheck:** clean (TypeScript strict)
- **Build:** production build green (30 routes)
- **Duplicates/redundancy audit (final):**
  - No duplicate exported components; the only repeated export name (`config`) is
    Next's required `proxy.ts` export, not a duplicate
  - Stale `.gitkeep` files removed from populated folders; kept only in the two
    genuinely empty ones (`src/components/charts`, `tests/fixtures`)
  - `PROJECT_REPORT.md` replaced by this report to avoid two overlapping documents
  - No temp/stray files in the repository

---

## 10. Known Limitations / Backlog

- Role KB salary/hours/workload are typical values until `scripts/verify-role-data.mjs`
  is run with Adzuna keys
- Platform migrations must be run once in the Supabase SQL Editor
- Google sign-in needs OAuth credentials in Supabase
- No committed Playwright E2E suite (flows were verified manually in a real browser)
- Post-MVP backlog: AI job search framework, DOCX export, more roles, live job
  ingestion UI, mobile admin tables

---

## 11. Running Locally

```bash
pnpm install
cp .env.example .env.local   # fill Supabase + Gemini keys
pnpm dev                    # http://localhost:3000
pnpm test ; pnpm lint ; pnpm typecheck ; pnpm build
```

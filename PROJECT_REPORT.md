# Apexa AI Resume Analyzer - Project Report

## Project Overview

**Project Name:** Apexa AI Resume Analyzer (PS-08)  
**Repository:** https://github.com/mohdazadchaudhary/Timevese  
**Branch:** `Azad` (main)  
**Status:** Complete MVP with all chunks C0-C12 implemented  
**Last Updated:** December 17, 2026

---

## 1. Project Description

Apexa AI Resume Analyzer is an AI-powered resume analysis tool that reviews a resume against a selected job role, highlights relevant skills, scores the profile, suggests improvements, and recommends the top 3 best-fit roles that respect the user's minimum job requirements.

**Core Principle:** Code measures, AI explains. Scores come from transparent deterministic formulas. The LLM only parses, rewrites, and explains.

---

## 2. Architecture

### Architecture Style
Layered architecture with a pure domain core:
- **Presentation Layer:** Next.js App Router pages, React components with shadcn/ui
- **Application Layer:** Next.js API routes (thin handlers for auth, validation, orchestration)
- **Domain Layer:** Pure TypeScript functions in `src/lib/` (no network, no framework imports)
- **Infrastructure Layer:** Adapters behind interfaces (LLM provider, GitHub client, Supabase)
- **Configuration Layer:** Role KB, weights, synonyms, prompts in `src/config/`

Dependencies point inward only: presentation -> application -> domain.

### Technology Stack
| Layer | Technology |
|-------|------------|
| Frontend | Next.js 16 (App Router), React 19, Tailwind CSS 4, shadcn/ui, Recharts, framer-motion, lucide-react |
| Backend | Next.js API Routes (Node.js) |
| Validation | Zod |
| Auth, DB, Storage | Supabase (Auth, PostgreSQL, Storage) with Row Level Security |
| LLM | Gemini free tier (default) or Ollama |
| Platform Data | GitHub REST API |
| PDF Processing | unpdf (PDF), mammoth (DOCX) |
| Testing | Vitest |
| Linting | ESLint 9 |
| Formatting | Prettier |
| Deployment | Vercel |
| CI/CD | GitHub Actions |

---

## 3. Folder Structure

```
Timevese/
├── README.md
├── AGENTS.md
├── PROJECT_REPORT.md
├── package.json
├── pnpm-lock.yaml
├── tsconfig.json
├── next.config.ts
├── postcss.config.mjs
├── eslint.config.mjs
├── vitest.config.mts
├── .prettierrc
├── .eslintrc.json
├── .env.example
├── .env.local (gitignored)
├── .gitignore
├── components.json
├── AGENTS.md
├── docs/
│   ├── 01-REQUIREMENTS.md
│   ├── 02-ARCHITECTURE.md
│   ├── 03-DATA-MODEL.md
│   ├── 04-API.md
│   ├── 05-SCORING.md
│   ├── 06-LLM-PROMPTS.md
│   ├── 07-UI-SPEC.md
│   ├── 08-SECURITY-PRIVACY.md
│   ├── 09-TEST-PLAN.md
│   ├── 10-DEPLOYMENT.md
│   ├── 11-ROLE-KB.md
│   ├── submission/
│   │   ├── round1-handwritten-notes.md
│   │   ├── timeverse-round1-ppt.pdf
│   │   ├── PS-08_PRD.pdf
│   │   └── PS-08_SRS.pdf
│   └── vibe-coding-skills.md
├── agents/
│   ├── 00-workflow.md
│   ├── 01-feature-request-template.md
│   ├── 02-requirement-analysis.md
│   ├── 03-planning-architecture.md
│   ├── 04-development.md
│   ├── 05-code-review.md
│   ├── 06-testing.md
│   └── 07-final-validation.md
├── tasks/
│   ├── TASKS.md
│   └── PROGRESS.md
├── src/
│   ├── app/
│   │   ├── layout.tsx
│   │   ├── page.tsx
│   │   ├── proxy.ts
│   │   ├── actions/
│   │   │   └── auth.ts
│   │   ├── api/
│   │   │   ├── analyses/
│   │   │   │   ├── route.ts
│   │   │   │   ├── [id]/
│   │   │   │   │   ├── route.ts
│   │   │   │   └── step/
│   │   │   │       └── route.ts
│   │   │   └── roles/
│   │   │       └── route.ts
│   │   ├── auth/
│   │   │   └── callback/
│   │   │       └── route.ts
│   │   ├── (app)/
│   │   │   ├── layout.tsx
│   │   │   ├── about/
│   │   │   │   └── page.tsx
│   │   │   ├── analyses/
│   │   │   │   ├── [id]/
│   │   │   │   │   └── page.tsx
│   │   │   ├── analyze/
│   │   │   │   └── page.tsx
│   │   │   ├── builder/
│   │   │   │   └── page.tsx
│   │   │   ├── contact/
│   │   │   │   └── page.tsx
│   │   │   ├── history/
│   │   │   │   └── page.tsx
│   │   │   ├── profile/
│   │   │   │   └── page.tsx
│   │   │   └── templates/
│   │   │       └── page.tsx
│   │   └── (auth)/
│   │       └── login/
│   │           └── page.tsx
│   ├── components/
│   │   ├── form/
│   │   │   └── analysis-form.tsx
│   │   ├── report/
│   │   │   ├── analysis-progress.tsx
│   │   │   └── analysis-report.tsx
│   │   └── ui/
│   │       ├── button.tsx
│   │       ├── input.tsx
│   │       ├── label.tsx
│   │       ├── select.tsx
│   │       └── textarea.tsx
│   ├── config/
│   │   ├── college-tiers.json
│   │   ├── prompts/
│   │   │   ├── parser.ts
│   │   │   └── suggestions.ts
│   │   ├── roles.json
│   │   ├── synonyms.json
│   │   └── weights.json
│   ├── lib/
│   │   ├── api/
│   │   │   ├── auth.ts
│   │   │   ├── errors.ts
│   │   │   ├── progress.ts
│   │   │   └── rate-limit.ts
│   │   ├── cache/
│   │   │   ├── hash.ts
│   │   │   └── index.ts
│   │   ├── config/
│   │   │   ├── index.ts
│   │   │   └── schemas.ts
│   │   ├── extract/
│   │   │   ├── errors.ts
│   │   │   ├── index.ts
│   │   │   ├── normalise.ts
│   │   │   ├── ocr.ts
│   │   │   └── validate.ts
│   │   ├── llm/
│   │   │   ├── gemini.ts
│   │   │   ├── index.ts
│   │   │   ├── json.ts
│   │   │   ├── ollama.ts
│   │   │   └── types.ts
│   │   ├── match/
│   │   │   ├── index.ts
│   │   │   └── preferences.ts
│   │   ├── parse/
│   │   │   ├── fallback.ts
│   │   │   ├── index.ts
│   │   │   ├── normalise-skills.ts
│   │   │   └── schema.ts
│   │   ├── pipeline/
│   │   │   └── index.ts
│   │   ├── platform/
│   │   │   ├── client.ts
│   │   │   ├── index.ts
│   │   │   └── types.ts
│   │   ├── redact/
│   │   │   └── index.ts
│   │   ├── report/
│   │   │   └── index.ts
│   │   ├── score/
│   │   │   ├── college.ts
│   │   │   ├── experience.ts
│   │   │   ├── index.ts
│   │   │   ├── keywords.ts
│   │   │   ├── platform.ts
│   │   │   ├── projects.ts
│   │   │   ├── schema.ts
│   │   │   ├── skills.ts
│   │   │   └── weights.ts
│   │   ├── suggest/
│   │   │   ├── guard.ts
│   │   │   ├── index.ts
│   │   │   └── schema.ts
│   │   ├── supabase/
│   │   │   ├── admin.ts
│   │   │   ├── client.ts
│   │   │   ├── env.ts
│   │   │   ├── repositories/
│   │   │   │   └── analyses.ts
│   │   │   ├── server.ts
│   │   │   ├── storage.ts
│   │   │   └── types.ts
│   │   └── utils.ts
│   └── proxy.ts
├── tests/
│   ├── integration/
│   │   ├── pipeline.test.ts
│   │   └── rls.test.ts
│   └── unit/
│       ├── analyses-repository.test.ts
│       ├── cache.test.ts
│       ├── config.test.ts
│       ├── extract.test.ts
│       ├── llm.test.ts
│       ├── match.test.ts
│       ├── parse.test.ts
│       ├── platform.test.ts
│       ├── redact.test.ts
│       ├── score.test.ts
│       ├── suggest.test.ts
│       └── utils.test.ts
├── .github/
│   └── workflows/
│       └── ci.yml
├── next-env.d.ts
└── next.config.ts
```

---

## 4. Chunks Completed

| Chunk | Name | Status | Description |
|-------|------|--------|-------------|
| C0 | Project Setup | ✅ Accepted | Next.js 16 + Tailwind 4 + Vitest + ESLint 9 + CI + folder layout |
| C1 | Auth and Data Layer | ✅ Accepted | Supabase clients, login flow, route protection, analyses repository, RLS test (AC-09) |
| C2 | Role Knowledge Base + Config | ✅ Accepted | 10 roles, Zod schemas, weights, synonyms, college tiers, roles API |
| C3 | Upload and Text Extraction | ✅ Accepted | PDF/DOCX extraction, magic-byte validation, 5MB limit, normalisation, OCR fallback hook |
| C4 | Redaction, LLM Adapter, Parsing | ✅ Accepted | Redaction (email/phone/name), Gemini+Ollama providers, Zod-validated parser with retry+fallback, injection guard (AC-08) |
| C5 | Scoring Engine | ✅ Accepted | All 6 component scorers (skills, projects, experience, keywords, college, platform), weight redistribution, worked example = 66 (AC-02, AC-07) |
| C6 | Role Matching + Preferences | ✅ Accepted | Preferences schema, salary/location/hours/workload comparers, must-have exclusion, 0.8/0.2 ranking, top-3 with fallback (AC-04, AC-05, IT-06) |
| C7 | GitHub Platform Enrichment | ✅ Accepted | GitHub REST client, platform scorer, enrich step in pipeline, graceful failure handling |
| C8 | Suggestions | ✅ Accepted | Zod-capped suggestions, Gemini prompt, retry, grounded-rewrite guard, injection test (IT-08) |
| C9 | Orchestration and API | ✅ Accepted | 5 API routes, step-chained pipeline, rate limiting (5/hr), error mapping, integration tests IT-01/05/09 |
| C10 | UI: Form and Progress | ✅ Accepted | Protected layout, full analysis form, 2s polling stepper, motion animations |
| C11 | UI: Report and Charts | ✅ Accepted | Gauge, radar, donut, keyword bars, top-3 bars, suggestions, platform panel, data tables for a11y |
| C12 | Hardening, History, Export | ✅ Accepted | History page with delete, PDF print export, security checklist updated, IT-08 injection test |

---

## 5. Key Features

### 5.1 Resume Analysis Pipeline
1. **Upload & Validate:** PDF/DOCX files, max 5MB, magic-byte validation
2. **Text Extraction:** unpdf (PDF) / mammoth (DOCX), whitespace normalisation
3. **Redaction:** Name, email, phone removed before external LLM call
4. **Parsing:** Gemini LLM with Zod schema validation, retry once, rule-based fallback
5. **Platform Enrichment:** GitHub REST API (repos, languages, stars, commits, README ratio)
6. **Scoring:** 6 component scores with weighted sum (skills 35%, projects 20%, experience 15%, platform 15%, keywords 10%, college 5%)
7. **Role Matching:** All roles scored, preference filtering, top-3 ranking
8. **Suggestions:** Bullet rewrites, keyword gaps, quick wins (LLM-generated, grounded in resume facts)
9. **Report:** Visual dashboard with charts and breakdown

### 5.2 Scoring Model (docs/05-SCORING.md)
| Component | Weight | Formula |
|-----------|--------|---------|
| Skills | 35% | (1.0 × matchedMust + 0.5 × matchedGood) / (totalMust + 0.5 × totalGood) × 100 |
| Projects | 20% | Top 3 projects: overlap×70 + metrics(15) + link(15), capped at 100 |
| Experience | 15% | min(100, relevantMonths / fullMarksMonths × 100) |
| Platform | 15% | 0.30×relevantRepos + 0.25×activity + 0.20×quality + 0.25×languageMatch |
| Keywords | 10% | matchedKeywords / totalKeywords × 100 |
| College | 5% | Tier-based score (max 5% weight) |

**Worked Example:** 0.35×80 + 0.2×65 + 0.15×40 + 0.15×70 + 0.1×55 + 0.05×60 = **66**

### 5.3 Role Matching (docs/05-SCORING.md)
- Ranking Score = 0.8 × profileFit + 0.2 × preferenceFit (or profileFit if no preferences)
- Preference Fit: salary, location, hours, workload (meets=1.0, close=0.5, fails=0.0)
- Must-have failures exclude roles
- Top 3 returned; if fewer than 3 pass, closest excluded roles shown with explanation

### 5.4 Privacy & Security
- ✅ Redaction before any external LLM call (name, email, phone)
- ✅ Row Level Security on analyses table (owner-only access)
- ✅ Private storage bucket for resumes
- ✅ API keys server-side only (never NEXT_PUBLIC_)
- ✅ Per-user rate limit (5 analyses/hour)
- ✅ LLM input delimited, output schema-validated
- ✅ No `dangerouslySetInnerHTML` with resume/LLM text
- ✅ No resume text logging

---

## 6. Pages & Routes

| Route | Description |
|-------|-------------|
| `/` | Landing page with hero, features, trust signals |
| `/login` | Sign in / sign up with email + optional Google OAuth |
| `/analyze` | Analysis form: file upload, role selection, platforms, minimum requirements |
| `/analyses/[id]` | Progress view (polling) → Report view with charts and suggestions |
| `/history` | Past analyses list with delete capability |
| `/profile` | User account settings and past analyses |
| `/builder` | Resume builder with template picker |
| `/templates` | Template gallery (6 templates) |
| `/about` | Mission, features, how it works |
| `/contact` | Contact form |
| `/api/analyses` | POST (create), GET (history) |
| `/api/analyses/[id]` | GET (status/report), DELETE |
| `/api/analyses/[id]/step` | POST (run next pipeline step) |
| `/api/roles` | GET (role list) |
| `/auth/callback` | OAuth callback |

---

## 7. Configuration Files

### src/config/roles.json
10 roles: Frontend Developer, Backend Developer, Full-Stack Developer, Android Developer, Flutter Developer, Data Analyst, ML Engineer, DevOps Engineer, UI/UX Designer, QA/Test Engineer

Each role includes: must_skills, good_skills, keywords, languages, salary_lpa, work_mode, typical_hours, workload

### src/config/weights.json
```json
{ "skills": 0.35, "projects": 0.2, "experience": 0.15, "platform": 0.15, "keywords": 0.1, "college": 0.05 }
```

### src/config/synonyms.json
Skill name normalization (JS→JavaScript, ReactJS→React, Node.js→node, etc.)

### src/config/college-tiers.json
Tier-based college scoring (IITs: 100, BITS/COEP/VJTI: 80, default: 50)

---

## 8. Test Results

| Test Suite | Tests | Status |
|------------|-------|--------|
| Unit Tests | 123 | ✅ All pass |
| Integration Tests | 12 (pipeline + RLS) | ✅ All pass |
| Lint (ESLint 9) | - | ✅ Clean |
| TypeScript Strict | - | ✅ Clean |
| Production Build | - | ✅ Clean |

### Key Acceptance Criteria Met
- AC-01: Valid upload + role → completed report with score and breakdown ✅
- AC-02: Same input → same score (deterministic) ✅
- AC-03: Suggestions valid with bullets, rewrites, keywords ✅
- AC-04: Role failing must-have excluded/flagged ✅
- AC-05: Top 3 roles shown with % and preferences met ✅
- AC-06: Report contains gauge, radar, donut, bars ✅
- AC-07: Works without platform links ✅
- AC-08: Personal data absent from LLM payload ✅
- AC-09: User cannot read another user's analysis ✅
- AC-10: Scanned file gives clear message, no crash ✅

---

## 9. Dependencies

### Production Dependencies
- next@16, react@19, react-dom@19
- zod@4 (schema validation)
- @supabase/supabase-js, @supabase/ssr (database)
- unpdf, mammoth (file extraction)
- @supabase/ssr (auth)
- recharts (charts)
- framer-motion (animations)
- lucide-react (icons)
- clsx, tailwind-merge (styling utilities)

### Development Dependencies
- typescript, @types/node, @types/react, @types/react-dom
- vitest (testing)
- eslint 9 (linting)
- prettier (formatting)
- tailwindcss, postcss (styling)

---

## 10. GitHub Repository

**URL:** https://github.com/mohdazadchaudhary/Timevese  
**Branch:** Azad (merged to main)  
**Total PRs:** 16  
**Total Commits:** ~25

### Pull Requests
1. PR #1: docs: add vibe coding skills guide
2. PR #2: feat: extraction, LLM adapter and validated parser (C3 + C4)
3. PR #3: docs: PRD/SRS context and MVP scope alignment
4. PR #4: feat: C5 scoring engine
5. PR #5: feat: C6 role matching and preferences
6. PR #6: docs: AI job search framework as post-MVP future scope
7. PR #7: feat: C8 suggestions
8. PR #8: feat: C9 orchestration and analysis API
9. PR #9: fix: re-export validateResumeFile
10. PR #10: docs: add PS-08 PRD and SRS
11. PR #11: feat: C10 + C11 UI (form, progress, report)
12. PR #12: fix: auth UX (unconfigured Google, unconfirmed email)
13. PR #13: feat: colorful motion UI - profile, builder, templates, about, contact
14. PR #14: feat: C7 GitHub platform enrichment
15. PR #15: docs: add PS-08 PRD and SRS
16. PR #16: feat: C12 hardening, history and export

---

## 11. Future Scope (Post-MVP)

- **C13 Deploy:** Vercel deployment, environment variables, demo prep
- **AI Job Search Framework:** scrape/rank/apply/interview/outcome workflow adapted from ai-job-search-dev/ai-job-search (MIT)
- **OCR for scanned PDFs** (stretch)
- **Live job posting ingestion**
- **Resume rewrite export to DOCX**
- **More roles, multi-language resumes**
- **Voice interviews, in-browser coding environment**

---

## 12. How to Run Locally

```bash
# Clone the repository
git clone https://github.com/mohdazadchaudhary/Timevese.git
cd Timevese

# Install dependencies
pnpm install

# Configure environment
cp .env.example .env.local
# Add your Supabase and Gemini API keys

# Run development server
pnpm dev

# Run tests
pnpm test

# Run lint
pnpm lint

# Run typecheck
pnpm typecheck

# Build for production
pnpm build
```

### Required Environment Variables (.env.local)
```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key
LLM_PROVIDER=gemini
GEMINI_API_KEY=your_gemini_api_key
GITHUB_TOKEN=your_github_token (optional, for platform enrichment)
ANALYSES_PER_HOUR=5
```

---

## 13. Team & Contributors

**Team:** Unknown Hustler  
**Members:** Azad, Suraj, Alka  
**Project ID:** PS-08  
**Hackathon:** Timeverse Hackathon

---

## 14. License

MIT License

---

*Report generated on December 17, 2026*
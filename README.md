<div align="center">

# Apexa AI

### From claim to proof.

AI resume analyzer: compare your resume with a target role, see exactly which skills and keywords match, get an explainable score, and find the roles that fit your life.

![Next.js](https://img.shields.io/badge/Next.js-16-000000?logo=nextdotjs&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-strict-3178C6?logo=typescript&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?logo=tailwindcss&logoColor=white)
![Supabase](https://img.shields.io/badge/Supabase-Postgres_+_Auth_+_Storage-3FCF8E?logo=supabase&logoColor=white)
![Gemini](https://img.shields.io/badge/AI-Gemini_free_tier-8E75B2?logo=googlegemini&logoColor=white)
![Vitest](https://img.shields.io/badge/tests-148_passing-6E9F18?logo=vitest&logoColor=white)
![Vercel](https://img.shields.io/badge/deploy-Vercel-000000?logo=vercel&logoColor=white)

</div>

---

## Why Apexa

Candidates guess what a role wants and get one opaque AI score. Apexa flips it:

- **Explainable score** - every point comes from a visible formula, not an AI guess
- **Evidence, not claims** - GitHub activity backs up listed skills
- **Fits your life** - top 3 roles respect your minimum salary, location, hours and workload
- **Privacy first** - name, email and phone are redacted before any external AI call

> **Principle:** code measures, AI explains. Scores are deterministic; the LLM only parses, rewrites and explains.

## Features

| | Feature | What it does |
|---|---|---|
| 01 | **Upload** | Resume (PDF/DOCX, max 5 MB), target role, optional GitHub and LinkedIn text |
| 02 | **Parse** | AI turns the resume into validated structured JSON (Zod-checked, retry, rule-based fallback, OCR for scans) |
| 03 | **Score** | Weighted 0-100 fit with a visible component breakdown |
| 04 | **Advise** | Missing keywords, grounded bullet rewrites, skill gaps |
| 05 | **Report** | Gauge, radar, donut, keyword bars, top 3 roles, PDF export |
| 06 | **Improve** | Full AI resume audit (10 dimensions) with section rewrites |
| 07 | **Build** | ATS resume builder with live preview, job-match drawer and refine-for-job |

## Architecture

Inspired by the project diagram: a resume seeker drives a user-experience layer, a thin
API layer, a pure analysis domain, and data/integration adapters.

```mermaid
flowchart TB
  Seeker(["Resume seeker"])

  subgraph UX["User experience"]
    Report["Analysis report"]
    Form["Analysis form"]
    Improver["Resume improver"]
    Profile["Profile editor"]
    Builder["Resume builder"]
  end

  subgraph API["Application API"]
    AnEp["Analysis endpoint"]
    ImEp["Improvement endpoint"]
    PrEp["Profile endpoint"]
    JoEp["Jobs endpoint"]
    Auth["Session auth"]
  end

  subgraph Domain["Analysis domain"]
    Pipeline["Analysis pipeline"]
    Extract["Resume extraction"]
    Parse["Resume parsing"]
    Score["Profile scoring"]
    Match["Role matching"]
    Suggest["Improvement suggestions"]
    Platform["Platform evaluation"]
    RoleKB["Role knowledge"]
    Rewrite["Resume rewriting"]
  end

  subgraph Data["Data and integrations"]
    Repo["Analysis repository"]
    Storage["Resume storage"]
    LLM["LLM adapters"]
    Jobs["Job dispatch"]
    PlatRepo["Platform repository"]
  end

  GitHub["GitHub API"]

  Seeker --> Form & Report & Improver & Profile & Builder
  Form -->|starts analysis| AnEp
  Improver -->|requests improvement| ImEp
  Profile -->|updates profile| PrEp
  Builder -->|searches jobs| JoEp
  AnEp & ImEp & PrEp --> Auth
  AnEp --> Pipeline
  Pipeline --> Extract --> Parse --> Score --> Match --> Suggest
  RoleKB --> Match & Score
  Platform --> Score
  Platform --> GitHub
  Repo --> Pipeline
  Storage --> Extract
  LLM --> Parse & Suggest & Rewrite
  PlatRepo --> Platform
  Jobs --> JoEp
  Pipeline --> Repo
```

### Analysis pipeline

```mermaid
sequenceDiagram
  actor U as User
  participant UI as Analyze page
  participant API as /api/analyses
  participant P as Pipeline
  participant AI as Gemini / Ollama
  participant DB as Supabase

  U->>UI: upload resume + pick role
  UI->>API: POST /api/analyses
  API->>DB: store file + queued row
  loop until completed (client polls every 2s)
    UI->>API: POST /api/analyses/:id/step
    API->>P: run next step
    alt parse
      P->>AI: parse redacted text
    else suggest
      P->>AI: write grounded advice
    end
    P->>DB: save result
    UI->>API: GET /api/analyses/:id
  end
  UI-->>U: full report
```

## Scoring model

`profileFit = Σ(component × weight)`, each component 0-100.

| Component | Weight | Basis |
|---|---:|---|
| Skills match | 35% | must-have skills 100%, good-to-have 50%, synonym-normalised |
| Projects | 20% | tech overlap with role + metrics + links |
| Experience | 15% | months relevant to role keywords / full marks |
| Platform | 15% | GitHub: relevant repos, activity, README quality, language match |
| Keywords (ATS) | 10% | matched role keywords / total, whole words only |
| College credibility | 5% | configurable tier list, never a gate |

Missing platform data **redistributes** its weight - it never penalises you.
Role ranking: `0.8 × profileFit + 0.2 × preferenceFit`, must-have failures excluded.

## Tech stack

| Layer | Tools |
|---|---|
| Frontend | Next.js 16 App Router, React 19, Tailwind CSS 4, shadcn-style primitives, Recharts, framer-motion, Lucide icons |
| Backend | Next.js API routes (Node), Zod validation |
| Auth & data | Supabase Auth (email + optional Google), Postgres with RLS, Storage (resumes, avatars) |
| AI | Gemini (parse/suggest/OCR/improve) or Ollama (local open model), behind one adapter |
| Integrations | GitHub REST API, Jobo job API |
| Quality | Vitest (148 tests), ESLint 9, TypeScript strict, Prettier |

## Quick start

```bash
git clone https://github.com/mohdazadchaudhary/Apexa-AI.git
cd Apexa-AI
pnpm install
cp .env.example .env.local   # add your Supabase + Gemini keys
pnpm dev                    # http://localhost:3000
```

Then in Supabase: run `docs/03-DATA-MODEL.md` SQL, the files in `supabase/migrations/`, and create a private `resumes` bucket.
Full instructions: [`docs/RUN-GUIDE.pdf`](docs/RUN-GUIDE.pdf).

```bash
pnpm test      # 148 unit + integration tests
pnpm lint      # ESLint
pnpm typecheck # TypeScript strict
pnpm build     # production build
```

## Project structure

```
src/
  app/                 pages and API routes (App Router)
    (app)/             signed-in shell: analyze, report, improve, builder, templates, history, profile
    admin/             admin dashboard: users, templates, settings
    api/               analyses, improve, jobs, profile, templates, admin/*
  components/
    ui/                shadcn-style primitives (button, card, dialog, badge, ...)
    form/ report/ improve/ resume/ layout/ motion/ profile/
  lib/
    score/ match/      deterministic scoring and role matching
    parse/ extract/    resume text -> structured JSON
    redact/            PII removal before external calls
    llm/ ai-service/   provider adapters (Gemini, Ollama)
    platform/ jobs/    GitHub and Jobo clients
    supabase/          clients and typed repositories
    pipeline/          step-driven analysis orchestration
  config/              roles, weights, synonyms, prompts (no logic)
tests/                 unit + integration (live Supabase)
supabase/migrations/   0001 platform tables, 0002 profile fields, 0003 llm cache
docs/                  requirements, architecture, API, scoring, design system, run guide
```

## API

| Route | Purpose |
|---|---|
| `POST /api/analyses` | Create an analysis (resume upload, rate limited) |
| `POST /api/analyses/:id/step` | Advance the pipeline one step |
| `GET /api/analyses/:id` | Status, progress and report |
| `GET /api/analyses` | History |
| `DELETE /api/analyses/:id` | Delete an analysis and its file |
| `GET /api/roles` | Role list |
| `GET/POST /api/improve` | Prefill or run the AI resume improver |
| `GET/PUT /api/profile` | Read or update the profile |
| `POST /api/profile/import` | Extract profile fields from a resume |
| `POST /api/profile/avatar` | Upload a profile photo |
| `GET /api/jobs` | Live job search |
| `/api/admin/*` | Users, templates, settings, analytics (admin only) |

Errors always use `{ "error": { "code": "...", "message": "..." } }`.

## Documentation

| Doc | Contents |
|---|---|
| [docs/01-REQUIREMENTS.md](docs/01-REQUIREMENTS.md) | Functional and non-functional requirements |
| [docs/02-ARCHITECTURE.md](docs/02-ARCHITECTURE.md) | Architecture and folder layout |
| [docs/05-SCORING.md](docs/05-SCORING.md) | Scoring and matching formulas |
| [docs/04-API.md](docs/04-API.md) | API reference |
| [DESIGN.md](DESIGN.md) | Brand design system (from the logo identity) |
| [docs/12-DESIGN-SYSTEM.md](docs/12-DESIGN-SYSTEM.md) | UI design system and screen prompts |
| [REPORT.md](REPORT.md) | Full project report |

## Team

Built at the Timeverse Hackathon by **Unknown Hustler** - Azad, Suraj, Alka.

## License

MIT

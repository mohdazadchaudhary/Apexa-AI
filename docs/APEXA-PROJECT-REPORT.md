# APEXA AI - AI RESUME ANALYZER
## Project Report - Problem Statement PS-08

**Event:** Tantra Utsav 2026-27 presents Timeverse Hackathon
**Repository:** https://github.com/mohdazadchaudhary/Apexa-AI
**Live application:** https://apexa.vercel.app
**Date:** 19 December 2026

---

## 1. Introduction of Industry & Organization

### 1.1 Introduction to the industry

The recruitment technology (HR tech) industry builds the software that connects candidates with employers: applicant tracking systems (ATS), resume parsers, job boards, matching engines and assessment tools. Employers receive hundreds of applications per role, and most large organizations filter them with automated systems before a human reads anything.

This automation has a well-documented failure mode. Keyword-matching ATS filters reject qualified candidates who describe the same skill with different words, and candidates rarely understand why they were rejected. Research on "hidden workers" (Harvard Business School and Accenture) found that 88% of employers admit qualified candidates are filtered out for not matching exact job-description criteria. The result is a lose-lose market: companies miss talent, and candidates get an opaque rejection.

The opportunity for a new product is therefore not another filter, but a **transparent advisory system**: one that measures a resume against a role with explainable rules, tells the candidate exactly what is missing, and helps them improve without inventing facts.

### 1.2 About the organization / team

Apexa AI is built by the Timeverse team for the Timeverse Hackathon 2026-27. The product is deployed on Vercel with Supabase as the managed backend. The team's engineering principles are: deterministic measurement, AI only where it adds understanding, and privacy by default.

---

## 2. Introduction of Product

### 2.1 Overview

Apexa AI is a web application that reviews a resume against a selected job role, highlights relevant skills and suggests honest improvements. It is a full-stack product: authentication, resume upload, an AI parsing and analysis pipeline, a scoring engine, role matching, an improvement workspace, a resume builder with export, and an admin dashboard.

### 2.2 Business need and functional purpose

Candidates need three things: an honest estimate of how well their resume fits a role, a clear list of what is missing, and concrete help to improve it. Apexa delivers all three:

- **Analysis:** upload a PDF or DOCX resume, choose a target role, optionally add GitHub/LinkedIn evidence and job preferences; Apexa parses the resume, scores it and ranks the best-fit roles.
- **Report:** a component-by-component score breakdown with matched/missing skills and keywords, charts and suggestions.
- **Improvement:** AI-rewritten bullets grounded in the resume's existing facts, plus a full resume builder with live preview, templates and real PDF/Word export.

### 2.3 What makes it different

- **Deterministic scoring.** Every point comes from a visible formula over the parsed resume and the role knowledge base. The LLM only parses, rewrites and explains - it never decides a score. The same input always produces the same score.
- **Honest AI.** Rewrites may only use facts already in the resume; numeric claims are checked against the source text.
- **Privacy.** Personal data (name, email, phone, address) is removed before any external LLM call.
- **Affirmative feedback.** Blank preference fields are ignored, never penalised, and missing platform data redistributes its weight instead of scoring zero.

### 2.4 Technologies used

| Layer | Technologies | Purpose |
|---|---|---|
| Frontend | Next.js 16 (App Router), React 19, TypeScript (strict), Tailwind CSS 4 | Server-rendered application and interactive workspace |
| Backend | Next.js route handlers, Zod validation | Thin, validated JSON APIs with a consistent error shape |
| AI | Gemini and Ollama behind one provider adapter | Resume parsing, suggestions, bullet refinement (JSON-only output, validated) |
| Data | Supabase Postgres, Row Level Security, Auth, Storage | User data, resume files, sessions |
| Scoring | Pure TypeScript functions (`src/lib/score`) | Deterministic, unit-tested profile-fit engine |
| Quality | Vitest (181 tests), ESLint, TypeScript, GitHub Actions CI | Verification on every push |
| Deployment | Vercel (connected to Apexa-AI `main`), Supabase | Production hosting and managed backend |

---

## 3. Introduction of Work Assigned

### 3.1 Problem statement PS-08

> **AI Resume Analyzer** - Build a tool that reviews a resume against a selected job role, highlights relevant skills, and suggests improvements.

### 3.2 How Apexa addresses the problem statement

| PS-08 requirement | Apexa implementation |
|---|---|
| Reviews a resume | PDF/DOCX upload, text extraction with OCR fallback, LLM parsing validated by Zod with a rule-based fallback |
| Against a selected job role | 10 role knowledge bases (must/good skills, keywords, languages, salary, work mode, workload) selected by the user, plus preference-aware ranking of all roles |
| Highlights relevant skills | Matched vs missing must/good skills and keywords in the report |
| Suggests improvements | Grounded AI suggestions, bullet rewriting, resume improving, and a builder with scoring inside |

### 3.3 Judging criteria mapped to Apexa

| Criterion | Marks | How Apexa delivers | Evidence |
|---|---|---|---|
| 01 Prototype functionality | 10 | Full working product: signup/login, upload, analysis, report, builder, exports, history, admin | Live at apexa.vercel.app; 181 automated tests |
| 02 Technical implementation | 10 | Layered architecture with a pure domain core, strict TypeScript, Zod at every boundary, RLS, CI + CD | Typecheck/lint/test/build all green; GitHub Actions CI; Vercel Git integration |
| 03 Innovation & creativity | 10 | Deterministic scoring plus AI explanation, PII redaction before LLM calls, grounded rewrites, six named resume templates, real PDF and Word export | Scoring audit and benchmark in docs/research |
| 04 Problem-solving effectiveness | 10 | Directly solves PS-08; explains *why* a score exists; affirmative framing; optional platform evidence never fails the analysis | Requirement-level report, preference matching |
| 05 Live demonstration & explanation | 10 | A rehearsed 3-minute demo (section 8.3) | - |

---

## 4. Detailed Study

### 4.1 System architecture

The application is a Next.js App Router project. API route handlers stay thin; business logic lives in pure functions under `src/lib`. The analysis runs as a **step-chained pipeline** - one step per HTTP request (`parse` -> `enrich` -> `score` -> `match` -> `suggest`) - so no request exceeds serverless time limits, and the client polls progress.

### 4.2 Resume parsing pipeline

1. File validation (magic bytes, size limit, supported type).
2. Text extraction with `unpdf` (PDF) or `mammoth` (DOCX); scanned files are detected and can go through an OCR hook.
3. Personal data redaction before any external call.
4. LLM parse with a strict schema, validated by Zod, retried once, then a rule-based fallback.
5. Durable Postgres cache keyed by the redacted resume hash, so the same resume never pays for the LLM twice.

### 4.3 Scoring engine

Six components, each 0-100, combined by validated weights (35% skills, 20% projects, 15% experience, 15% platform, 10% keywords, 5% college). If GitHub data is absent or fails, its weight is redistributed across the rest so a missing optional stage never penalises the candidate. The engine is pure, deterministic and documented in the report's Scoring audit deliverable.

### 4.4 Role matching and suggestions

Every role is ranked by 0.8 x profile fit + 0.2 x preference fit (salary, location, hours, workload), must-have failures are excluded, and the top three are returned with a closest-match fallback. Suggestions are capped, schema-validated and filtered by a grounded-rewrite guard.

### 4.5 Data and security

Supabase Postgres with Row Level Security isolates each user's analyses; resumes live in a private bucket; secrets are environment variables only. API errors always use one shape: `{ "error": { "code": "...", "message": "..." } }`.

---

## 5. Outcome (Case Study)

### 5.1 User journey

Open the app -> sign in -> upload a resume, choose a role (optionally GitHub/LinkedIn and preferences) -> watch the progress stepper -> read the report (score, components, matched/missing items, top roles, suggestions) -> improve bullets or open the builder -> edit sections with a live A4 preview -> export PDF or Word.

### 5.2 Observed challenges and resolution

| Challenge | Resolution |
|---|---|
| GitHub profile URLs were passed straight to the API and returned "profile not found" | Normalise plain names, @handles and profile URLs before the request; unit tested |
| A resume job titled "JavaScript Developer" counted as Java experience | Whole-word keyword matching; benchmarked (false positive removed, all other fixtures unchanged) |
| A role weight override could zero every available component | Fallback to default weights; property-tested |
| Production deployed without environment variables (HTTP 500) | Audited the runtime logs, added all variables to Vercel Production, redeployed - HTTP 200 |

### 5.3 Key outcomes

- A complete, deployed product that directly answers PS-08.
- An explainable score: users see every component, weight and missing item.
- Honest AI output enforced by tests (grounded rewrites, deterministic scores).
- 181 automated tests, clean lint and typecheck, valid production build, CI on every push, CD on `Apexa-AI` `main`.

---

## 6. Schematic Diagram and Explanation

```
+---------------------- Browser (React 19 / Next.js client) ----------------------+
|  Analyze form -> progress  |  Report  |  Builder + templates + exports        |
+------------------------------------+-------------------------------------------+
                                     | fetch / JSON
+------------------------------------ v -------------------------------------------+
| Next.js route handlers (thin, Zod validated, uniform error shape)              |
|  /api/analyses  /api/analyses/:id  /:id/step  /api/roles  /api/improve ...      |
+------------------------------------+-------------------------------------------+
                                     v
+------------------------- Pure domain core (src/lib) ---------------------------+
| extract -> redact -> parse (LLM + Zod + fallback) -> score -> match -> suggest |
+-------------+----------------------------------+-------------------------------+
              |                                  |
    +---------v---------+              +---------v----------+
    | Supabase Postgres |              | LLM adapter        |
    | RLS, storage      |              | Gemini / Ollama    |
    +-------------------+              +--------------------+
```

The diagram shows the separation that carries the project: the browser never talks to the database or the model directly; every request is validated at the API boundary; the domain core is pure and unit-tested; and the two external services (database, LLM) sit behind small adapters.

---

## 7. Test Reports

| ID | Test | Expected | Result |
|---|---|---|---|
| TC01 | Unit + integration suite (`pnpm test`) | All tests pass | 22 files, 181/181 passed |
| TC02 | Lint (`pnpm lint`) | No errors | Clean |
| TC03 | Type check (`pnpm typecheck`) | No errors | Clean |
| TC04 | Production build (`pnpm build`) | Build succeeds | Succeeded |
| TC05 | Deterministic scoring (AC-02) | Same input, same output | Passed |
| TC06 | RLS isolation (AC-09) | One user cannot read another's data | Passed against live Supabase |
| TC7 | Prompt-injection safety (IT-08) | Score unchanged | Passed |
| TC08 | CI on GitHub Actions | Green on push/PR | Green on Azad; main run after the last push |
| TC09 | CD on Vercel | Push to `Apexa-AI/main` deploys | Production deployment triggered automatically |
| TC10 | Live route | HTTP 200 | apexa.vercel.app -> HTTP 200 |

---

## 8. Deployment and Demonstration

### 8.1 Deployment architecture

Vercel hosts the Next.js application, connected to the `Apexa-AI` GitHub repository (`main` = production, other branches = previews). Supabase provides Postgres, Auth and file storage. Secrets live in Vercel environment variables and `.env.local` (never committed).

### 8.2 Request size constraint

The application caps resume uploads at 5 MB, while Vercel's default request-body limit is 4.5 MB. Files between the two limits can therefore be rejected at the platform edge before reaching the app. This is a documented known limitation; the safe fix is to lower the application cap (or opt in to Vercel's larger request-body support on a plan that allows it).

### 8.3 Three-minute demo script (for criterion 05)

1. **0:00** - Landing page: one sentence on what Apexa does.
2. **0:20** - Sign in with the demo account.
3. **0:40** - Upload a resume, pick "Android Developer", paste a GitHub profile URL, set one preference.
4. **1:10** - Show the progress stepper (each step is a real pipeline stage).
5. **1:40** - Report: read the score, one component, matched vs missing skills, top-3 roles.
6. **2:20** - Open the Builder: change a template, click "Submit & score", then "Improve with AI".
7. **2:50** - Download the real PDF and Word files.
8. **3:00** - Close with the architecture sentence: deterministic code measures, the AI explains and rewrites, and the user sees every point.

---

## 9. Learning Outcomes and Future Scope

**Learning outcomes:** building a production-grade Next.js application; designing a deterministic scoring engine with documented weights; validating LLM output with schemas and fallbacks; working with Supabase RLS and storage; CI/CD with GitHub Actions and Vercel; the discipline of proving changes with tests and benchmarks instead of intuition.

**Future scope:** embedding-based semantic skill matching (validated before enabling), requirement-level evidence snippets, fairness regression tests, a real README/commit signal for GitHub evidence, ESCO-style skill taxonomy, recruiter-outcome calibration.

---

## 10. Conclusion

Apexa AI answers PS-08 with a complete, deployed product: it reviews a resume against a chosen role, highlights the relevant and missing skills, and suggests grounded improvements - while keeping every score explainable and every AI output honest. The judging criteria are covered by working features, a tested and documented codebase, and a live demonstration path. The project is ready to present and ready to deploy.

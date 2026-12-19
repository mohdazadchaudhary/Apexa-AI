# TASKS: Chunked Task List

Work **one chunk at a time** through the 7-stage agent workflow (`agents/00-workflow.md`). Size: S under half a day, M about a day, L more than a day (for a beginner team). Tick `[x]` when accepted at stage 7.

## Milestone map

| Milestone (PRD)  | Chunks     | Result                          |
| ---------------- | ---------- | ------------------------------- |
| Foundation       | C0, C1, C2 | Project, auth, data, role KB    |
| M1 Core pipeline | C3, C4     | Resume to structured JSON       |
| M2 Scoring       | C5         | Score with breakdown            |
| M4 Matching      | C6         | Top 3 roles + preferences       |
| M3 Advice        | C8         | Suggestions                     |
| Orchestration    | C9         | End to end analysis API         |
| UI               | C10, C11   | Form, progress, report          |
| M5 Evidence      | C7         | GitHub platform score           |
| M6 Polish        | C12, C13   | Hardening, export, deploy, demo |

**Minimum demoable product = C0 to C6 + C8 + C9 + C10 + C11.** C7, C12 (export/history) and C13 polish are upgrades.

## Dependency order

```
C0 -> C1 -> C2 -> C3 -> C4 -> C5 -> C6 -> C8 -> C9 -> C10 -> C11 -> C12 -> C13
                              \-> C7 (after C4, merges into C5 via platform component) /
```

Parallel option for a team: one person on UI (C10 with mocked API after C9 contract is fixed), one on pipeline (C3 to C8).

---

## C0 Project setup (S)

Goal: runnable skeleton, tooling, conventions.

- [x] T0.1 Create Next.js (TypeScript, App Router) project, pnpm, Tailwind, shadcn/ui
- [x] T0.2 Add Zod, Vitest, ESLint, Prettier, `typecheck` script
- [x] T0.3 Create folder layout from `docs/02-ARCHITECTURE.md`
- [x] T0.4 `.env.example`, `.gitignore`, README quick start
- [x] T0.5 GitHub repo, branch rule (`chunk/Cn-slug`), CI: lint + typecheck + test
- [x] T0.6 Copy `docs/`, `agents/`, `tasks/`, `AGENTS.md` into repo
      Acceptance: `pnpm dev` shows a home page; `pnpm test` runs one sample test; CI green.

## C1 Auth and data layer (M)

Goal: users can sign in; analyses stored securely.

- [x] T1.1 Supabase project; run SQL from `docs/03-DATA-MODEL.md`
- [x] T1.2 RLS policies on `analyses`; private `resumes` bucket with owner policy
- [x] T1.3 Supabase client helpers (browser, server, service role)
- [x] T1.4 Login page (email + Google), sign-out, route protection
- [x] T1.5 Typed repository functions: createAnalysis, updateStatus, saveResult, getAnalysis, listAnalyses, deleteAnalysis
      Acceptance: user A cannot read user B's row (test AC-09); sign in/out works.

## C2 Role knowledge base and config (S)

Goal: editable, validated configuration.

- [x] T2.1 Zod schemas for Role, Weights, Synonyms
- [x] T2.2 `roles.json` with 8 to 10 roles from `docs/11-ROLE-KB.md` (verify values against real job postings)
- [x] T2.3 `weights.json`, `synonyms.json`, tier list for college score
- [x] T2.4 Config loader that validates at startup (weights sum to 1, min skills/keywords per role)
- [x] T2.5 `GET /api/roles`
      Acceptance: invalid config fails fast with a clear message; roles endpoint returns id + title.

## C3 Upload and text extraction (M)

Goal: resume file to clean text. (FR-IN-01/02, FR-EXT)

- [x] T3.1 File validation: type by extension + magic bytes, size 5 MB
- [x] T3.2 PDF extraction (unpdf) and DOCX extraction (mammoth)
- [x] T3.3 Text normalisation (whitespace, bullets, hyphenation)
- [x] T3.4 Scanned/short text detection (under 200 chars gives SCANNED_FILE)
- [x] T3.5 Store file in Supabase Storage; compute resume hash
- [x] T3.6 Unit tests with fixtures (good, docx, scanned)
      Acceptance: AC-10; extraction tests pass; error codes match `docs/04-API.md`.

## C4 Redaction, LLM adapter and parsing (L)

Goal: resume text to validated structured JSON. (FR-PAR)

- [x] T4.1 Redaction: email, phone formats (+91), name, address; tests
- [x] T4.2 LLM adapter interface + Gemini provider + Ollama provider; timeout
- [x] T4.3 ParsedResume Zod schema from `docs/03-DATA-MODEL.md`
- [x] T4.4 Parser prompt (docs/06) with delimiter and injection guard
- [x] T4.5 JSON extraction (strip fences), validate, retry once, then fallback
- [x] T4.6 Rule-based fallback parser (sections, skills from synonym table, months)
- [x] T4.7 Synonym normalisation of skills
- [x] T4.8 Cache by hash + role
- [x] T4.9 Tests: bad JSON, injection text, personal data absent from payload (AC-08)
      Acceptance: AC-08; invalid LLM output never crashes; fallback sets `fallbackUsed`.

## C5 Scoring engine (M)

Goal: deterministic component scores and profile fit. (FR-SCO)

- [x] T5.1 Skill scorer
- [x] T5.2 Project scorer
- [x] T5.3 Experience scorer
- [x] T5.4 Keyword scorer (matched/missing lists)
- [x] T5.5 College scorer (max weight 5%)
- [x] T5.6 Weight resolver with redistribution when platform missing
- [x] T5.7 Overall profile fit + breakdown object (Scores schema)
- [x] T5.8 Skill category aggregation for radar chart
- [x] T5.9 Unit tests incl. worked example = 66, determinism (AC-02), AC-07
      Acceptance: all formulas equal `docs/05-SCORING.md`; AC-02 and AC-07 pass.

## C6 Role matching and preferences (M)

Goal: top 3 roles filtered by user minimums. (FR-MAT, F8)

- [x] T6.1 Preferences Zod schema and normaliser (blank = not applicable)
- [x] T6.2 Factor comparers: salary, location, hours, workload (meets/close/fails)
- [x] T6.3 Preference fit calculator (null if none applicable)
- [x] T6.4 Must-have exclusion logic
- [x] T6.5 Score all roles + ranking formula + tie-break by title
- [x] T6.6 Fallback: closest roles with explanation when none pass
- [x] T6.7 Unit tests incl. IT-06, AC-04, AC-05
      Acceptance: AC-04, AC-05; blank preferences never reduce a score.

## C8 Suggestions (M)

Goal: bullet-point improvements, rewrites, keyword gaps. (FR-SUG)

- [x] T8.1 Suggestions Zod schema with caps
- [x] T8.2 Prompt (docs/06) using only resume facts
- [x] T8.3 Validation + retry; graceful "unavailable" result
- [x] T8.4 Guard: reject rewrites that add unknown tools/numbers (simple check against resume text)
- [x] T8.5 Tests with mocked LLM, including injection resume (IT-08)
      Acceptance: AC-03; suggestions never contain facts absent from the resume.

## C9 Orchestration and API (L)

Goal: end-to-end analysis with progress. (FR-STA, docs/04)

- [x] T9.1 `POST /api/analyses`: validate, store file, create row, start pipeline
- [x] T9.2 Pipeline runner with step functions and status updates
- [x] T9.3 Step chaining that respects serverless time limits
- [x] T9.4 `GET /api/analyses/:id` with progress and report assembly
- [x] T9.5 `GET /api/analyses`, `DELETE /api/analyses/:id` (removes file)
- [x] T9.6 Per-user rate limit (5/hour)
- [x] T9.7 Error mapping to the codes in docs/04
- [x] T9.8 Integration tests IT-01 to IT-05, IT-07, IT-09
      Acceptance: AC-01; completes with LLM mocked; optional stage failure does not fail analysis.

## C7 Platform enrichment: GitHub (M)

Goal: real-activity evidence. (FR-PLT)

- [x] T7.1 GitHub client with token, timeouts, rate-limit handling
- [x] T7.2 Metrics: repos, languages, stars, commits in 90 days, README ratio, role-relevant repos
- [x] T7.3 Platform scorer per `docs/05-SCORING.md`
- [x] T7.4 Pasted LinkedIn text merged through the parser (dedupe)
- [x] T7.5 Tests with recorded responses (IT-03, IT-04)
      Acceptance: missing/404/rate-limited profile skips platform and completes with a notice.

## C10 UI: form and progress (M)

Goal: user can submit and watch progress. (docs/07)

- [x] T10.1 App shell, navigation with icons, protected layout
- [x] T10.2 Analysis form sections: resume/role, platforms, minimum requirements (with must-have toggles)
- [x] T10.3 Client validation and error messages
- [x] T10.4 Privacy notice before upload
- [x] T10.5 Progress stepper polling every 2 s; failure with retry
- [x] T10.6 Responsive and keyboard checks
      Acceptance: first-time user completes a submission without help (NFR-USA-01); 360 px layout works.

## C11 UI: report and charts (L)

Goal: the visual report. (FR-REP, docs/07)

- [x] T11.1 Score gauge + summary line
- [x] T11.2 Skill chips: matched vs missing (must/good)
- [x] T11.3 Radar chart (skill categories) and donut (component contribution)
- [x] T11.4 Keyword bar chart + list
- [x] T11.5 Suggestions block with original vs improved bullets
- [x] T11.6 Top 3 roles bars + preference table (icons + labels)
- [x] T11.7 Platform evidence panel (when data exists)
- [x] T11.8 Empty/loading/error/fallback-notice states; back controls on every sub-view
- [x] T11.9 Chart data tables for accessibility
      Acceptance: AC-06; works with and without platform data.

## C12 Hardening, history and export (M)

- [x] T12.1 History page (list, open, delete)
- [x] T12.2 PDF export (print stylesheet or html2pdf)
- [x] T12.3 Security checklist from `docs/08` completed
- [x] T12.4 Injection and error-path tests (IT-08)
- [x] T12.5 Performance check: median under 45 s; cache verified
- [x] T12.6 Accessibility pass (labels, focus, not colour-only)
      Acceptance: all Must tests pass; checklist ticked.

## C13 Deploy and demo prep (S)

- [ ] T13.1 Vercel deploy + env vars; Supabase awake
- [ ] T13.2 Sample resumes (3) pre-analysed and cached
- [ ] T13.3 Pre-demo checklist from `docs/10`
- [ ] T13.4 Demo script rehearsed (3 minutes)
- [ ] T13.5 Final PPT/README updated with screenshots
      Acceptance: full demo run twice without errors on the deployed site.

## C14 Candidate ATS resume workspace (M) — post-MVP extension

Goal: improve the candidate-side builder without changing the PS-08 analysis pipeline or adding recruiter workflows.

- [ ] T14.1 Add a Zod-validated structured resume draft schema
- [ ] T14.2 Build controlled Contact, Summary, Experience, Projects, Education, Skills, and Certifications sections
- [ ] T14.3 Support keyboard-accessible section reordering and editable bullets
- [ ] T14.4 Render a single-column selectable-text preview with A4/Letter print sizing
- [ ] T14.5 Add a deterministic JD keyword inspector and section/format checks
- [ ] T14.6 Connect bullet refinement to the configured open-model service with redaction, validation, retry, grounding checks, and accept/reject
- [ ] T14.7 Save drafts locally with clear save and unsaved-change states; update API/UI/prompt docs
      Acceptance: the candidate can edit structured sections, reorder them, inspect JD keyword coverage, review/refuse/apply grounded bullet suggestions, and print a multi-page text-based resume. No recruiter pipeline or database schema changes are included.

## C15 Premium product UI refresh (M) — design extension

Goal: adapt the existing Apexa experience to a premium dark product aesthetic while preserving the analyzer and candidate builder workflows.

- [ ] T15.1 Establish dark-first neutral design tokens with light and system theme support
- [ ] T15.2 Redesign the landing page with editorial hero type, restrained spotlight, and real product preview
- [ ] T15.3 Apply shared tokens to app surfaces and controls; keep printable resume sheets isolated
- [ ] T15.4 Audit legacy hard-coded colors, theme selectors, and responsive overflow
- [ ] T15.5 Update UI/design docs and validate the production build
      Acceptance: the app opens in dark mode by default, the home theme toggle switches themes without layout overflow, and resume analysis/editor behavior remains intact. Do not add fabricated testimonials, logos, user counts, or pricing.

## C16 Advanced motion system (M) — design extension

Goal: add a consistent, restrained motion language to the existing Apexa interface using the installed Motion dependency and free Transitions.dev patterns.

- [ ] T16.1 Define typed motion durations, easing, spring, and reusable reveal/swap variants
- [ ] T16.2 Add shared card, control, theme, toggle, and route transition behavior
- [ ] T16.3 Animate nav indicators, menus, mobile nav, dialogs, JD inspector, tabs, and analysis progress state changes
- [ ] T16.4 Respect reduced motion and keyboard/mobile interaction; avoid layout-thrashing and broad `transition: all`
- [ ] T16.5 Audit shared CSS tokens, existing durations, and animation conflicts; update UI motion docs
- [ ] T16.6 Validate lint, typecheck, tests, desktop/mobile behavior, keyboard operation, and reduced-motion behavior
      Acceptance: existing analysis and resume workflows remain functional, shared motion values are tokenized, reduced-motion preference removes nonessential movement, and all validation checks pass.

---

## Risk buffer

Keep 15% of time free. If behind, cut in this order: C12 export, C7 platforms, history page, college score (set weight 0).

## Backlog (not in MVP)

OCR for scanned PDFs, live job posting ingestion, resume rewrite export to DOCX, more roles, multi-language resumes.

### Post-MVP: AI job search framework

After the MVP is complete, adopt the workflow from [ai-job-search-dev/ai-job-search](https://github.com/ai-job-search-dev/ai-job-search) (MIT): profile setup, job scraping and ranking, tailored CV + cover letter drafting with an ATS parseability check, interview prep and outcome tracking. It is built for Claude Code; we will run it through the opencode agent (SubQ) instead - the skill files are read and executed by the agent, so the slash-command layer is re-created as our own commands/workflows.

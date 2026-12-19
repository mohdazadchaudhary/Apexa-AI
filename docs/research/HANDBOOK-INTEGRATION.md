# Apexa AI - Handbook Research Integration Report

Version 1.0 - 19 December 2026 - Apexa AI Resume Analyzer (PS-08)

Source: `azad-technology-design-engineering-handbook.md` (Azad Technology Design & Engineering Standard, 2,420 lines, Parts 1-8 + pre-launch checklist), read in full before this work started. Companion documents: `MASTER-RESEARCH.md` (literature, gap analysis, roadmap) and `SCORING-ENGINE-AUDIT.md` (scoring audit and benchmark).

## 1. How the handbook was applied

The handbook is written for a premium software agency and portfolio website. This report therefore extracts **principles**, not surface style: no agency branding, portfolio copy patterns or marketing-specific guidance was applied to the resume-analysis engine. Each handbook item was classified as:

- **Followed already** - the codebase already satisfies the principle; evidence given.
- **Adopted now** - a gap was found and fixed in this round.
- **Roadmap** - applicable but not validated or not safely doable now.
- **Not applicable** - portfolio/marketing-specific (brand archetypes, pricing psychology, case-study templates, CTA psychology, etc.).

## 2. System audit (as implemented)

| Layer | Implementation | Files |
|---|---|---|
| UI | Next.js 16 App Router, Tailwind 4, shadcn-style primitives, Recharts, framer-motion | `src/app/**`, `src/components/**` |
| API | Thin route handlers: analyses, roles, improve, profile, templates, jobs, admin, resume refine | `src/app/api/**` |
| Domain core (pure) | extract (unpdf/mammoth + OCR hook), redact, parse (LLM + Zod + retry + rule fallback), score, match, suggest (capped, grounded guard) | `src/lib/{extract,redact,parse,score,match,suggest}` |
| Orchestration | One pipeline step per request, durable Postgres LLM cache | `src/lib/pipeline/index.ts`, `src/lib/cache` |
| LLM | Gemini / Ollama behind one provider interface, JSON-only + Zod | `src/lib/llm/*` |
| Data | Supabase Postgres with RLS, private resumes bucket, public avatars bucket | `supabase/`, `src/lib/supabase/**` |
| Config | Roles, weights, synonyms, college tiers - Zod-validated at startup | `src/config/*.json`, `src/lib/config` |
| Builder | Resume draft schema, deterministic JD matcher, safe bullet refiner, ATS preview | `src/lib/resume/*` |

## 3. Handbook-to-Apexa applicability map

### 3.1 Engineering architecture and maintainability

| Handbook | Principle | Apexa status | Evidence / action |
|---|---|---|---|
| 6.1 Next.js | Server Components by default; narrow `"use client"` boundaries | Followed | Client components only where interaction is needed (`ats-score-drawer.tsx`, `resume-editor` etc.); API routes stay server-side |
| 6.4 TypeScript | `strict` mode; no routine `any` | Followed | `tsconfig.json` strict; `typecheck` clean |
| 6.10 Folder structure | Separate shared primitives from route-specific code; logic in `lib/` | Followed | `components/ui` vs feature folders; domain logic in `src/lib/*` per AGENTS.md |
| 6.12 Component architecture | Composition over boolean-prop sprawl | Followed | Small single-purpose components; no over-configurable mega-components found |
| 6.2 React | State complexity matches need | Followed | Local state only; no global state library |
| 6.3 Tailwind | Tokens in the theme, not arbitrary values | Mostly followed | Tokens are CSS variables in `globals.css`; a few arbitrary values remain in feature UI - roadmap |

### 3.2 Design tokens

| Handbook | Principle | Apexa status | Evidence / action |
|---|---|---|---|
| 3.6 / 6.11 | Tokens as single source of truth in code | Followed | Palette/type/spacing live as CSS variables in `src/app/globals.css` and are consumed via Tailwind utilities; `AGENTS.md` forbids hardcoded hex in components |
| 3.5 Color science | Semantic tokens; no colour-only status | Followed | Status uses text + icon; contrast checked in UI review |

### 3.3 Accessibility

| Handbook | Principle | Apexa status | Evidence / action |
|---|---|---|---|
| 3.8 / 6.8 | Semantic HTML, keyboard operability, visible focus | Followed | Native controls, labelled forms, focus styles, reduced-motion hook (`use-reduced-motion`) |
| 6.8 | Automated a11y linting | Followed | `eslint-config-next` ships `eslint-plugin-jsx-a11y` rules (verified in `node_modules/eslint-config-next/dist/index.js`) |
| 2.12 Fitts | 44px touch targets | Followed | Button sizes meet the 44px minimum on mobile |
| 3.8 | Manual keyboard/screen-reader testing | Roadmap | Needs a human pass; automated tests cannot prove it |
| 3.5 | No colour-only meaning | Followed | Status badges pair colour with words/icons |

### 3.4 Performance

| Handbook | Principle | Apexa status | Evidence / action |
|---|---|---|---|
| 6.7 / 8.7 | Core Web Vitals budgets | Partial | App is server-rendered with route-level splitting; no Lighthouse CI or bundle budget yet - roadmap |
| 8.4 Lazy loading | Defer non-critical work | Followed | Heavy interactive components are client-boundary scoped |
| 6.9 Bundle discipline | No whole-library imports | Followed | Tree-shaken `lucide-react`/`recharts` imports; no WebGL |
| 8.6 Fonts | Self-hosted, limited weights | Followed | IBM Plex Sans/Mono, two weights max (per AGENTS.md) |

### 3.5 Data validation and error handling

| Handbook | Principle | Apexa status | Evidence / action |
|---|---|---|---|
| 8.2 / 6.4 | Validate untrusted input | Followed | Zod on config, LLM output, preferences, form data; `{error:{code,message}}` for every endpoint (`src/lib/api/errors.ts`) |
| 8.2 | Server-side validation only is trusted | Followed | All routes validate on the server; client validation is additive |
| 2.10 Peak-End | Flows end with next steps | Follows product UX; not audited this round | - |

### 3.6 Testing

| Handbook | Principle | Apexa status | Evidence / action |
|---|---|---|---|
| Test pyramid / pure-function testing | Core logic unit-tested | Mostly followed | 166 tests: score, match, parse, extract, cache, LLM, admin, RLS, pipeline |
| Testing gap | Untested pure function | **Adopted now** | `jd-match.ts` had no tests; 7 added |
| Benchmarking | Measure before claiming improvement | **Adopted now** | `tests/bench/scoring-benchmark.test.ts` (legacy vs current on shared fixtures) |

### 3.7 Security

| Handbook | Principle | Apexa status | Evidence / action |
|---|---|---|---|
| 8.2 | Security headers | Partial -> improved | `next.config.ts` had nosniff, frame-deny, referrer and permissions policies; **HSTS added now** |
| 8.2 | CSP | Roadmap | Needs a nonce-aware Next.js policy and browser verification; not added blindly |
| 8.2 | Dependency audit, rate limiting | Followed | `checkRateLimit` on analysis creation; Supabase RLS; secrets only in `.env.local` |
| 8.2 | Server-side validation | Followed | See 3.5 |

### 3.8 UX and explainability

| Handbook | Principle | Apexa status | Evidence / action |
|---|---|---|---|
| 3.9 Interaction design | Immediate feedback for every action | Followed | Loading states, progress stepper, disabled states |
| 4.3 User flow | Show progress on multi-step flows | Followed | 2s polling stepper on the analysis page |
| 5.1 Motion | Respect `prefers-reduced-motion` | Followed | `use-reduced-motion` used by animated components |
| Explainability | Show the why next to the number | Partial | Components + weights + matched/missing items are shown; **ATS/relevance labels clarified now**; proxy metrics not yet explained - roadmap |

### 3.9 Not applied

Parts 1 (business strategy), 2.6-2.10 (persuasion, luxury, memory), 4.5-4.8 (conversion, CTA, onboarding), 6.5-6.6 (shadcn theming, SEO for a marketing site), 7 (content/case studies/testimonials) and 5.7-5.8 (Three.js/GSAP) are portfolio-marketing specific or irrelevant to this app's surface, and were deliberately not imported.

## 4. Research-to-implementation matrix

| Current method | Identified issue | Recommended method | Evidence | Priority |
|---|---|---|---|---|
| Experience keywords matched by substring | "JavaScript Developer" counted as Java experience | Whole-word matching (same rule as keywords) | Benchmark: collision 100 -> 0, 7/8 fixtures unchanged | **P1 - implemented** |
| `resolveWeights` returns all zeros when a role override zeroes available components | Whole profile silently scores 0 | Fall back to defaults over available components | Benchmark: weight total 0 -> 1 | **P2 - implemented** |
| Report/drawer labelled "ATS Keywords" / "ATS match inspector" | Conflates ATS formatting with job relevance | "Role keywords" / "Job match inspector"; explicit "not a guarantee" copy | Handbook 3.5/8.2; product requirement to separate the two | **P3 - implemented** |
| College matched by substring against short names | Full institution names miss the tier | Add full-name aliases to the tier list | Test: 50 -> 100 for "Indian Institute of Technology Bombay" | **P4 - implemented** |
| `jd-match.ts` untested | Silent regressions possible | Unit tests: synonyms, repeats, missing sections, malformed JD, length stability | 7 tests, all green | **P5 - implemented** |
| No scoring benchmark | Improvements unprovable | Legacy-vs-current harness on shared fixtures | 4 benchmark tests incl. 100-case property test | **P6 - implemented** |
| GitHub `readmeRatio` is a constant estimate; `languages` are repo counts; `recentCommits90d` counts updated repos | Platform signals overstate what they measure | Fetch per-repo README/languages or relabel in UI | Code inspection (`platform/client.ts`) | P7 - roadmap |
| Projects overlap denominator = full requirement set | Project component structurally capped | Normalise by project tech count or min(req, k) | Mathematical analysis in `SCORING-ENGINE-AUDIT.md` | P8 - needs product decision |
| No CSP header | XSS surface wider than necessary | Nonce-based CSP, tested in a preview | Handbook 8.2 | P9 - roadmap |
| No bundle budget / Lighthouse CI | Performance can regress silently | Budgets + Lighthouse CI | Handbook 6.9/8.3/8.7 | P10 - roadmap |
| `console.error` only | No structured logs or correlation ids | Minimal structured logger (no new dependency) | Handbook engineering standards | P11 - engineering hypothesis |
| Semantic matching absent | Paraphrased skills missed | Embedding component with weight 0 until validated | MASTER-RESEARCH section 11; Resume2Vec | P12 - research |

## 5. Files changed in this round

| File | Why it changed |
|---|---|
| `src/lib/score/experience.ts` | Whole-word keyword matching to remove the JavaScript-as-Java false positive |
| `src/lib/score/weights.ts` | Defaults fallback when a role override leaves zero weight for available components |
| `src/config/college-tiers.json` | Full-name aliases for the listed IITs (recall only, same tier scores) |
| `src/components/resume/ats-score-drawer.tsx` | Title/aria-label renamed from "ATS inspector" to "Job match inspector" |
| `src/components/report/analysis-report.tsx` | "ATS Keywords" renamed to "Role keywords" with non-guarantee description |
| `next.config.ts` | Added `Strict-Transport-Security` |
| `tests/unit/score.test.ts` | Tests for both fixes and the college alias |
| `tests/unit/jd-match.test.ts` | New - first tests for the JD matcher |
| `tests/bench/scoring-benchmark.test.ts` | New - legacy-vs-current benchmark + seeded property test |
| `docs/05-SCORING.md` | Documented the two behaviour changes |
| `docs/research/SCORING-ENGINE-AUDIT.md` | New - scoring audit, proposed methodology, benchmark report |
| `docs/research/HANDBOOK-INTEGRATION.md` | This report |
| `tasks/PROGRESS.md` | Status board entry |

## 6. Prioritised roadmap

**Quick wins (validated, low risk)**
1. P1-P6 above (shipped).
2. Relabel platform proxies in the UI and correct the "bytes" wording in `docs/05-SCORING.md`.
3. Add a `README` note in the report explaining how `profileFit` differs from ATS formatting readiness.

**Next (needs validation)**
4. Projects overlap normalisation (P8) - benchmark both formulas on the fixture set first.
5. Nonce-based CSP (P9) with a browser check.
6. Bundle budget + Lighthouse CI (P10).
7. Structured logging with redaction (P11).

**Architectural / research**
8. Semantic skill component with zero default weight, evaluated with nDCG/RBO (P12).
9. Platform evidence v2 (README presence, repo size, real commit activity) behind the existing optional stage.

## 7. Updated architecture

```mermaid
flowchart LR
  subgraph Client
    UI[Next.js App UI]
    Builder[Resume Builder + JD Match Inspector]
  end
  subgraph API
    R1[/api/analyses]
    R2[/api/analyses/:id/step]
    R3[/api/improve + /api/resume/refine-bullet]
  end
  subgraph Core[Pure domain core]
    EX[extract + OCR hook] --> RD[redact]
    RD --> PA[parse LLM + Zod + fallback]
    PA --> SC[score]
    SC --> MA[match + preferences]
    MA --> SU[suggest + grounded guard]
  end
  subgraph Evidence
    KB[Role knowledge base]
    GH[GitHub optional stage]
    CACHE[(Postgres LLM cache)]
  end
  DB[(Supabase Postgres + RLS)]
  UI --> R1 --> EX
  UI --> R2 --> EX
  Builder --> JD[deterministic JD matcher]
  PA -.cached.-> CACHE
  SC --- KB
  MA --- KB
  EX --- GH
  R1 --> DB
  R2 --> DB
  R3 --> DB
  SC --> TEST[unit + benchmark tests]
  MA --> TEST
  JD --> TEST
```

## 8. Verification

Run on 19 December 2026 in `D:\Timevese`:

- `pnpm test` - 20 files, **166/166 tests pass** (was 148; +18 new).
- `pnpm lint` - clean (0 errors, 0 warnings).
- `pnpm typecheck` - clean.
- `pnpm build` - production build succeeds.

Benchmark evidence and all scoring tables: `docs/research/SCORING-ENGINE-AUDIT.md` section 5.

# 02 Architecture

## Architecture style
**Layered architecture with a pure domain core** (Clean Architecture's dependency rule applied inside the domain).

| Layer | Where | Rule |
|---|---|---|
| Presentation | `src/app` pages, `src/components` | Renders, validates input, calls the API |
| Application | `src/app/api` route handlers | Thin: auth, validation, orchestration only |
| Domain | `src/lib/{extract,redact,parse,score,match,suggest,report}` | Pure functions: no network, no framework imports |
| Infrastructure | `src/lib/{llm,platform,cache,supabase}` | Adapters behind interfaces (LLM provider, GitHub client, Supabase) |
| Configuration | `src/config` | Role KB, weights, synonyms, prompts |

Dependencies point inward only: presentation -> application -> domain. Infrastructure is injected into the application layer through interfaces (e.g. `LlmProvider`); the domain never imports infrastructure.

Why not microservices: one Next.js deploy, a small team, and serverless route handlers already give step isolation per pipeline stage. Why not full Clean Architecture folders: the team is small and time-boxed; layers are enforced by module boundaries instead of extra directory ceremony.

## Overview
One Next.js project (UI + API routes) with Supabase for auth, data and files. Business logic is pure TypeScript in `src/lib`.

```
Browser (Next.js UI)
   |  POST /api/analyses (file, role, links, preferences)
   v
API route -> create analysis row (status queued) -> run pipeline steps
   |
   +-> extract   (unpdf / mammoth; scan -> multimodal LLM OCR) -> clean text
   +-> redact    (regex: name, email, phone)
   +-> parse     (LLM adapter -> Zod validate -> retry -> fallback)
   +-> enrich    (GitHub REST API; pasted LinkedIn text via parser)
   +-> score     (pure functions, uses roles.json + weights)
   +-> match     (score all roles, apply preferences, rank top 3)
   +-> suggest   (LLM adapter -> Zod validate)
   +-> report    (assemble JSON for charts)
   v
Supabase Postgres (analyses.jsonb columns)   Supabase Storage (resume files)
UI polls GET /api/analyses/:id for status and report
```

## Pipeline steps and status values
| Step | Status set | Failure policy |
|---|---|---|
| extract | extracting | fail analysis with message |
| parse | parsing | retry once, then fallback |
| enrich | enriching | skip, redistribute weight |
| score | scoring | fail analysis (bug) |
| match | scoring | fail analysis (bug) |
| suggest | suggesting | return report with suggestions section marked unavailable |
| done | completed | |

Serverless time limits: each step is a separate invocation (`POST /api/analyses/:id/step`) or a chained call; the client polls status. Keep every call under the host limit.

## Modules (src/lib)
| Module | Responsibility |
|---|---|
| extract | PDF/DOCX to text, normalise, scanned detection |
| redact | Remove personal data before external calls |
| llm | Provider adapter (Gemini, Ollama), JSON-only call, timeout, retry |
| parse | Prompt, Zod schema, fallback keyword extractor, synonym normalisation |
| platform | GitHub client, LinkedIn text intake |
| score | Component scorers + weighted sum |
| match | Score all roles, preference fit, ranking |
| suggest | Prompt, schema, caps |
| report | Assemble chart-ready data |
| cache | Hash(resume text + role + prefs) lookup |

## Folder layout
```
src/app/(auth)/login
src/app/analyze            form
src/app/analyses/[id]      progress + report
src/app/history
src/app/api/analyses/route.ts
src/app/api/analyses/[id]/route.ts
src/app/api/roles/route.ts
src/components/{form,report,charts,ui}
src/lib/...
src/config/{roles.json,synonyms.json,weights.json,prompts/}
tests/{unit,integration,fixtures}
```

## Key decisions
| Decision | Reason |
|---|---|
| Next.js API routes, no separate backend | One deploy, small team |
| jsonb columns for results | Schema flexibility under time pressure |
| LLM behind an adapter | Swap Gemini/Ollama without touching scoring |
| Scoring in pure functions | Deterministic, testable, explainable |
| Role data in JSON | Editable without code changes |

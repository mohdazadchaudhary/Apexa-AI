# PROGRESS

Updated by every agent at the end of each stage.

| Chunk | Name                           | Stage (1-7) | Status      | Owner | Branch         | Notes                                                                                                                       |
| ----- | ------------------------------ | ----------- | ----------- | ----- | -------------- | --------------------------------------------------------------------------------------------------------------------------- |
| C0    | Project setup                  | 7           | Accepted    | Agent | chunk/C0-setup | Next.js 16 + Tailwind 4 + Vitest + ESLint 9 + CI                                                                            |
| C1    | Auth and data layer            | 7           | Accepted    | Agent | Azad           | AC-09 verified by RLS integration test; login-form manual check pending                                                     |
| C2    | Role KB and config             | 7           | Accepted    | Agent | Azad           | 10 roles, Zod-validated at startup, /api/roles                                                                              |
| C3    | Upload and extraction          | 7           | Accepted    | Agent | Azad           | unpdf + mammoth, magic-byte validation, OCR fallback hook                                                                   |
| C4    | Redaction, LLM, parsing        | 7           | Accepted    | Agent | Azad           | Gemini + Ollama adapter, Zod-validated parse, retry, fallback; AC-08 tested                                                 |
| C5    | Scoring engine                 | 7           | Accepted    | Agent | Azad           | All formulas per docs/05; worked example = 66; AC-02 and AC-07 tested                                                       |
| C6    | Role matching + preferences    | 7           | Accepted    | Agent | Azad           | Ranking 0.8/0.2, must-have exclusion, closest-role fallback; AC-04, AC-05, IT-06 tested                                     |
| C8    | Suggestions                    | 7           | Accepted    | Agent | Azad           | Zod caps, retry, grounded-rewrite guard, IT-08 tested                                                                       |
| C9    | Orchestration and API          | 7           | Accepted    | Agent | Azad           | 5 routes, step-chained pipeline, rate limit, error mapping; IT-01/05/09 verified live                                       |
| C7    | GitHub enrichment              | 7           | Accepted    | Agent | Azad           | GitHub REST client, platform scorer, enrich step in pipeline; optional stage never fails analysis                           |
| C10   | UI form + progress             | 7           | Accepted    | Agent | Azad           | Protected (app) layout, full form, 2 s polling stepper                                                                      |
| C11   | UI report + charts             | 7           | Accepted    | Agent | Azad           | Gauge, radar, donut, keyword bars, top roles, suggestions; data tables for a11y                                             |
| C12   | Hardening, history, export     | 7           | Accepted    | Agent | Azad           | History page + delete, PDF print, IT-08 injection test, security checklist updated                                          |
| C13   | Deploy and demo prep           |             | Not started |       |                |                                                                                                                             |
| C14   | Candidate ATS resume workspace | 4           | In review   | Agent |                | Candidate-side only; structured editor, deterministic JD inspector, safe bullet refiner, selectable-text print preview. Typecheck, lint, and build pass. |
| C15   | Premium product UI refresh      | 4           | In review   | Agent |                | Dark-first tokens, screenshot-inspired landing hero, public theme toggle, shared surface cleanup, CSS/theme audit; responsive browser check and production build pass. |
| C16   | Advanced motion system          | 7           | In review   | Agent |                | Free Transitions.dev patterns adapted to typed motion tokens; route/nav/dialog/JD drawer/tab/theme/card motion, reduced-motion safeguards, and CSS token audit complete. Desktop/mobile browser checks passed (nav, Escape, JD drawer, theme, tilt/reduced motion, no horizontal overflow); typecheck, lint, build, and all 148 tests pass. History was empty, so the delete-confirm modal could not be opened manually. |
| C17   | Research & enhancement blueprint | 1           | In review   | Agent | Azad           | Seven sources analysed (Sackett et al.; Hidden Workers; Hoffman et al.; ATS pack; Resume2Vec; Lo et al. - abstract only; Azad engineering handbook). System audit, gap analysis, scoring audit + benchmark and roadmap in docs/research/{MASTER-RESEARCH,HANDBOOK-INTEGRATION,SCORING-ENGINE-AUDIT}.md + APEXA-MASTER-RESEARCH.pdf. Validated fixes: whole-word experience match, zero-weight fallback, college aliases, ATS/relevance label split, HSTS, jd-match tests. 166/166 tests, lint, typecheck and build pass. |

Status values: Not started, In progress, In review, In testing, Accepted, Blocked.

## Decisions log

| Date       | Decision                                                                                                          | Reason                                                                           |
| ---------- | ----------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------- |
| 2026-12-15 | Scores computed by code; LLM only parses and writes advice                                                        | Explainable, deterministic                                                       |
| 2026-12-15 | Minimum job requirements (salary, location, hours, workload) filter and rank roles                                | Replaces missing salary data source                                              |
| 2026-12-17 | Layered architecture with a pure domain core; no microservices                                                    | Single Next.js deploy, small team, serverless steps already isolate the pipeline |
| 2026-12-17 | MVP stays the PS-08 resume-analyzer subset of the Apexa AI platform PRD; Next.js API routes kept over Spring Boot | PRD leaves the backend choice open; one deploy, small team                       |

## Open questions

1. Final 8 to 10 roles and verified role data
2. LLM provider for demo (Gemini free tier with redaction, or Ollama)
3. Retention period for resumes
4. Keep or drop college score

## Backlog

- [ ] Post-MVP: AI job search framework - scrape/rank/apply/interview/outcome workflow adapted from `ai-job-search-dev/ai-job-search` (MIT), run via the opencode agent instead of Claude Code.

## Bugs

| #   | Chunk | Description | Severity | Status |
| --- | ----- | ----------- | -------- | ------ |

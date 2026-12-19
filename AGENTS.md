# AGENTS.md: Rules for every coding agent

## Project
Apexa AI Resume Analyzer (PS-08). Read `README.md` and `docs/01-REQUIREMENTS.md` before any work.

## Non-negotiable rules
1. **Scores are computed by deterministic code**, never by the LLM. Same input gives the same score.
2. **LLM output is untrusted.** Always request JSON only, validate with Zod, retry once, then fall back to rule-based extraction.
3. **Never invent resume content.** Suggested rewrites may only use facts present in the resume.
4. **Redact before sending to an external LLM:** remove name, email, phone (and address if found).
5. **No secrets in code or git.** Keys live in `.env.local` and Vercel env vars.
6. **No scraping** of LinkedIn or any site that forbids it. Use the GitHub REST API and user-pasted text only.
7. **Blank preference fields are ignored**, never penalised.
8. **Role data is "typical"**, labelled as such in the UI.
9. **Optional stages (platform enrichment) must never fail the whole analysis.**

## Conventions
- TypeScript strict mode. No `any` without a comment.
- Business logic in `src/lib/*` as pure functions; API routes stay thin.
- Config (roles, weights, synonyms, prompts) in `src/config/*`, never hard-coded in logic.
- Every pure function in `lib/score` and `lib/match` has unit tests.
- Component naming: PascalCase; files in kebab-case for non-components.
- Commits: `feat|fix|test|docs|chore(scope): message`, one chunk per branch (`chunk/C3-scoring`).
- Error responses use `{ "error": { "code": "...", "message": "..." } }`.

## Definition of Done (per task)
- Code compiles, lint passes, tests for the task pass.
- Acceptance criteria in `tasks/TASKS.md` met.
- Docs updated if behaviour or schema changed.
- `tasks/PROGRESS.md` updated.

## Agent workflow
Seven stages with gates. See `agents/00-workflow.md`.

## When unsure
Ask one specific question. Do not guess scoring weights, schema fields or API shapes that are already defined in `docs/`.

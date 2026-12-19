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

## UI Rules
- Use the existing primitives in `src/components/ui` and Tailwind. No custom CSS unless unavoidable (then only in `globals.css`).
- One font pair: IBM Plex Sans for UI, IBM Plex Mono for numbers/dates. Max 2 weights per font.
- Palette: 1 primary, 1 neutral scale, 1 accent - defined as CSS variables in `globals.css`. Never hardcode hex values in components.
- Spacing on an 8px scale. Generous whitespace. Max content width ~1200px.
- Every page: clear header/hero, one CTA per section, consistent section padding.
- Mobile-first; test at 360px and 1440px.
- Subtle motion only (hover, fade-in). Always respect `prefers-reduced-motion`.
- After every UI change: screenshot with the browser tools, critique against these rules, fix, repeat (max 3 loops).
- Always add hover/focus states, empty states, and sufficient contrast. Status is never colour alone - pair it with an icon or a word.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

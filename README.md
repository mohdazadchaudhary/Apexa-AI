# Apexa AI Resume Analyzer (PS-08)

Reviews a resume against a selected job role, highlights relevant skills, scores the profile, suggests improvements, and recommends the top 3 best-fit roles that respect the user's minimum job requirements.

> **Principle:** code measures, AI explains. Scores come from transparent formulas. The LLM only parses, rewrites and explains.

## Features
1. Review against a selected role (resume + role knowledge base)
2. Relevant skills, experience and projects
3. Overall profile score with component breakdown
4. Bullet-point improvement suggestions
5. Relevant keywords + platform-based evaluation (GitHub, pasted LinkedIn text, links)
6. Visual report (gauge, radar, donut, bars)
7. Top 3 job roles with % fit
8. User minimum requirements (salary, location, hours, workload) used to filter and rank roles

## Product vision (PRD/SRS)
The full Apexa AI platform also covers skill verification (Claimed / Likely / Verified), an 8-week learning roadmap, AI mock interviews, a career coach, job matching and a QR profile. This repo builds the **PS-08 hackathon MVP**: resume analysis, role-fit scoring, suggestions and top-3 role matching. The official PRD and condensed project documentation are in `docs/submission/`; the later platform phases are out of scope for this build.

## Stack
Next.js (App Router, TypeScript), Tailwind CSS, shadcn/ui, Recharts, Supabase (Auth, Postgres, Storage), Zod, unpdf / mammoth, LLM adapter (Gemini free tier or Ollama), GitHub REST API, Vitest, Vercel.

## Project layout
```
apexa/
  README.md              this file
  AGENTS.md              rules every coding agent must follow
  docs/                  requirements, architecture, data, API, scoring, prompts, UI, security, tests, deploy
  agents/                prompt for each stage of the agent workflow (7 stages, with gates)
  tasks/TASKS.md         chunked task list (C0 to C10)
  tasks/PROGRESS.md      live status board
src/                     (created during C0)
  app/                   pages and API routes
  lib/{extract,redact,parse,score,match,suggest,platform,llm,report}/
  config/{roles.json,synonyms.json,weights.json}
  config/prompts/        prompt text files
tests/                   unit, integration, fixtures
```

## How to work with the agents
Read `agents/00-workflow.md`. Work one chunk from `tasks/TASKS.md` at a time. Every stage ends with a gate question; do not start the next stage until the gate is answered yes.

## Run locally (after C0)
```bash
pnpm install
cp .env.example .env.local   # fill keys
pnpm dev
pnpm test
```

## Document map
| File | Purpose |
|---|---|
| docs/01-REQUIREMENTS.md | Functional and non-functional requirements with IDs |
| docs/02-ARCHITECTURE.md | Components, pipeline, folder layout |
| docs/03-DATA-MODEL.md | Tables, JSON schemas |
| docs/04-API.md | Endpoints, request/response, errors |
| docs/05-SCORING.md | Scoring and matching formulas |
| docs/06-LLM-PROMPTS.md | Prompts, schemas, retry rules |
| docs/07-UI-SPEC.md | Screens, components, charts |
| docs/08-SECURITY-PRIVACY.md | Security and privacy rules |
| docs/09-TEST-PLAN.md | Test strategy and cases |
| docs/10-DEPLOYMENT.md | Env vars, deploy, demo checklist |
| docs/11-ROLE-KB.md | Role knowledge base schema and starter roles |

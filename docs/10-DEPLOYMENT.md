# 10 Deployment and Demo

## Environment variables (.env.example)
```
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=        # server only
LLM_PROVIDER=gemini               # gemini | ollama
GEMINI_API_KEY=                   # server only
GEMINI_MODEL=gemini-3.5-flash-lite # optional override
OLLAMA_BASE_URL=http://localhost:11434
OLLAMA_MODEL=llama3.1              # optional override

# AI Resume Improver - open-source model only (never the main app LLM)
RESUME_IMPROVER_PROVIDER=ollama    # ollama (open model) | gemini (emergency fallback)
OPEN_MODEL_BASE_URL=http://localhost:11434
OPEN_MODEL_NAME=llama3.1

# Admin dashboard access (comma-separated), in addition to profiles.role = 'admin'
ADMIN_EMAILS=
GITHUB_TOKEN=                     # server only, read-only public data
ANALYSES_PER_HOUR=5
```

## Supabase setup
1. Create project. Run SQL from `docs/03-DATA-MODEL.md`.
2. Create private bucket `resumes` and an owner-only policy.
3. Enable email and Google auth.
4. Open the project before the demo (free projects can pause when idle).

## Vercel
1. Import the GitHub repo. Framework: Next.js.
2. Add env vars. Mark secrets as server-only.
3. Deploy. Check function time limits against the slowest step.

## Pre-demo checklist
- [ ] Supabase project awake, login works
- [ ] Sample resume pre-analysed; result cached
- [ ] GitHub token valid; sample username works
- [ ] LLM key valid; fallback tested by disabling the key once
- [ ] Local Ollama backup running (if available)
- [ ] Browser zoomed and logged in; second device ready
- [ ] Slides open; 60-second pitch rehearsed

## Demo script (3 minutes)
1. Problem (20 s): candidates guess; scores are opaque.
2. Upload resume, choose role, add GitHub, set minimums (40 s).
3. Progress view then report: score gauge, breakdown, keyword gaps (60 s).
4. Suggestions and rewritten bullets (30 s).
5. Top 3 roles with preference match; change a minimum, re-run to show filtering (30 s).

## Rollback
Keep the previous Vercel deployment; promote it if the new one fails.

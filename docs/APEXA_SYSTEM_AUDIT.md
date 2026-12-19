# Apexa AI - Full-System Audit

Version 1.0 - 19 December 2026 - audited in `D:\Timevese` (branch `Azad`, mirrored to `Apexa-AI`)

## 1. Executive summary

This audit prioritised the three requested objectives in order: branding correctness, preservation of existing screens, and verified defects. The branding outlier was real and is fixed (the login page used a generic file icon instead of the approved Apexa mark), and the app now ships a browser icon derived from the same mark. All 18 page/layout entries and 17 API endpoints in the App Router inventory were accounted for; no page, route or feature was removed. The full quality gate passes: 181 tests, lint, typecheck and production build. Remaining limitations are listed honestly in section 11 - several kinds of audit (manual screen-reader passes, exhaustive dead-code removal, CSP) were not performed and are not claimed.

## 2. Route inventory

Pages, layouts and route handlers found under `src/app`:

| Area | Entries |
|---|---|
| Root | `layout.tsx`, `page.tsx` (landing) |
| Auth | `(auth)/login/page.tsx`, `auth/callback/route.ts` |
| App shell | `(app)/layout.tsx` |
| App pages | `analyze`, `analyses/[id]`, `history`, `builder`, `improve`, `templates`, `about`, `contact`, `profile` |
| Admin | `admin/layout.tsx`, `admin/page.tsx`, `admin/users`, `admin/templates`, `admin/settings` |
| API | `analyses` (create/list), `analyses/[id]`, `analyses/[id]/step`, `roles`, `improve`, `profile`, `profile/import`, `profile/avatar`, `resume/refine-bullet`, `templates`, `jobs`, `admin/users`, `admin/settings`, `admin/analytics`, `admin/templates/[kind]`, `admin/templates/[kind]/[id]` |

## 3. Old branding locations discovered

- `src/components/auth/login-form.tsx`: a generic `FileText` icon on a solid primary square instead of the approved `ApexaMark`.
- `src/app/layout.tsx`: metadata had title/description but no icon, and no `app/icon` file existed - the browser favicon was missing entirely.
- No obsolete logo image files exist in the repository (`public/` has no logo assets), so the "old logo asset" is the login icon above; the approved mark is the code-drawn SVG in `src/components/layout/logo.tsx` (DESIGN.md identity). The footer already used the approved mark correctly.

## 4. Branding migration completed

- Login page now renders the approved `ApexaMark` at 48px instead of the generic icon; proportions preserved (no stretch, recolour or improvisation).
- Added `src/app/icon.svg` - the same mark on the dark brand surface - which Next.js serves automatically as the browser/app icon.
- Verified the mark is the single logo source: header (`Logo`), footer (`ApexaMark`), login (`ApexaMark`), icon (`icon.svg`).
- No logo assets were deleted because none were unreferenced in the repo.

## 5. Defects discovered

| # | Area | Defect |
|---|---|---|
| 1 | Branding | Login page showed a generic icon, not the Apexa mark |
| 2 | Branding | No favicon/app icon |
| 3 | Scoring | Experience counted "JavaScript Developer" as Java experience (substring) |
| 4 | Scoring | A role weight override could zero every available component, silently scoring the profile 0 |
| 5 | College | Full institution names ("Indian Institute of Technology Bombay") missed the tier list |
| 6 | Builder | Only print existed; no real PDF or Word export |
| 7 | Builder | No scoring or AI improvement inside the builder |
| 8 | Navigation | Duplicate "Admin dashboard" menu item |
| 9 | Navigation | No route-level loading state, forms had no pending state |
| 10 | Auth | Signed-in users still saw the login form |
| 11 | Labels | "ATS Keywords" / "ATS match inspector" conflated ATS formatting with job relevance |
| 12 | Tests | `jd-match.ts` (pure, used by the builder) had no tests |
| 13 | Tests | No scoring benchmark to prove any scoring change |

## 6. Defects fixed (verified)

1-2. Login mark replaced; `icon.svg` added.
3. Whole-word experience matching (`src/lib/score/experience.ts`) - benchmark: false positive 100 -> 0, 7/8 fixtures unchanged.
4. Weight fallback to defaults (`src/lib/score/weights.ts`) - benchmark: weight total 0 -> 1.
5. Full-name aliases (`src/config/college-tiers.json`) - test 50 -> 100.
6-7. Real PDF (`pdf-lib`) and Word (`docx`) exports plus "Submit & score" and "Improve with AI" in the builder.
8. Duplicate menu item removed.
9. `(app)/loading.tsx` skeleton; `SubmitButton` pending states.
10. `/login` redirects signed-in users to `next` or `/profile`.
11. Labels renamed to "Role keywords" / "Job match inspector" with non-guarantee copy.
12-13. 7 JD-matcher tests and a legacy-vs-current scoring benchmark (including a 100-case seeded property test).

## 7. Files removed

None. No file was proven unreachable: every candidate is referenced by routes, tests or framework conventions. Old brand assets do not exist in the repository.

## 8. Files modified (this audit and the preceding change sets)

Branding/audit commit: `src/components/auth/login-form.tsx`, `src/app/icon.svg` (new), `docs/APEXA_SYSTEM_AUDIT.md`.
Earlier validated change sets on the same branch: `src/lib/score/{experience,weights}.ts`, `src/config/college-tiers.json`, `src/components/resume/{ats-resume-preview.tsx,ats-score-drawer.tsx,resume-preview.module.css}`, `src/components/report/analysis-report.tsx`, `src/components/layout/app-header.tsx`, `src/components/ui/submit-button.tsx` (new), `src/app/(app)/{builder/page.tsx,loading.tsx}`, `src/app/(auth)/login/page.tsx`, `src/lib/resume/{analyse,templates,export-pdf,export-docx,download}.ts` (new), `next.config.ts`, `package.json`/lockfile, `docs/05-SCORING.md`, research documents, and the matching test files. Each is documented in `docs/research/SCORING-ENGINE-AUDIT.md` and `docs/research/HANDBOOK-INTEGRATION.md`.

## 9. Security and performance findings

- Security headers were already present (nosniff, frame-deny, referrer policy, permissions policy); HSTS was added. CSP is still missing - it needs a nonce-aware Next.js policy and a browser verification pass, so it is left as a documented gap rather than added blindly.
- Server-side validation (Zod), rate limiting, RLS and `.env.local`-only secrets are in place; no secret is referenced from client code.
- LLM output is validated (Zod) with retries and a rule-based fallback; prompt-injection scoring is covered by an integration test.
- Performance: the two export libraries are lazy-loaded on click; the scoring engine is pure and fast; the new benchmark runs in ~2 s. Bundle budgets/Lighthouse CI are still a roadmap item.

## 10. Test commands and actual results

```
pnpm lint       -> clean (0 errors, 0 warnings)
pnpm typecheck  -> clean
pnpm test       -> 22 files, 181/181 tests passed
pnpm build      -> production build succeeded
```

Integration suites (`tests/integration`) run against live Supabase locally and skip in CI without secrets, by design.

## 11. Known limitations and unresolved issues

- Manual screen-reader and full keyboard-only testing of every flow was not performed in this session.
- No exhaustive dead-code sweep beyond the files touched; no file was removed.
- CSP, bundle budgets/Lighthouse CI, structured logging and real GitHub README/commit signals remain roadmap items.
- The projects-overlap scoring formula is documented behaviour and was deliberately not changed.
- Password reset flow was not exercised end-to-end in this audit.
- The Vercel project is linked to `Apexa-AI`; the live alias is `https://apexa.vercel.app`.
- The Vercel MCP server still requires the user's `/mcps` sign-in.

## 12. Deployment readiness assessment

Ready. The production build is valid, the Vercel project is connected to `Apexa-AI` (production branch `main`), environment variables are configured in Vercel Production, and the live alias returned HTTP 200 after the env fix. Latest commits: Timevese `Azad` and the synced `Apexa-AI` `main`, which triggers the production deployment automatically.

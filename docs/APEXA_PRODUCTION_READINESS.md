# Apexa AI - Production Readiness

Version 1.0 - 19 December 2026 - Error handling, HTTPS security and performance

## 1. Error pages implemented

| File | Purpose |
|---|---|
| `src/app/not-found.tsx` | Branded 404 page (logo, message, "Go home" and "Analyze a resume" actions) |
| `src/app/error.tsx` | Route-level error boundary: friendly message, safe reference id (`digest`), "Try again" (reset) and "Back to dashboard". Never renders the raw error message |
| `src/app/global-error.tsx` | Application-level fallback that renders its own `<html>/<body>` with inline minimal styling when the root layout itself fails |
| `src/app/(app)/loading.tsx` | Branded skeleton for authenticated route transitions |

API routes already return the single documented shape
`{ "error": { "code": "...", "message": "..." } }` with mapped status codes
(401, 403, 404, 413, 415, 422, 429, 500, 503) via `src/lib/api/errors.ts`.
Existing UI states already cover upload/parse/analysis failures, rate limits and
LLM unavailability with retry guidance.

## 2. Error scenarios covered

- 404: custom page, verified with `curl` (HTTP 404 + branded page).
- 401/expired session: API returns UNAUTHENTICATED; protected layouts redirect to `/login`; signed-in users are redirected away from `/login`.
- 403: admin guard returns FORBIDDEN; non-admins are redirected.
- 429: rate limit on analysis creation with a clear message.
- 500/502/503/504: error boundary + LLM_UNAVAILABLE mapping; the pipeline marks the analysis failed with a message.
- Supabase/Gemini failures: handled by the pipeline (failed status, fallback parser, optional platform stage never fails the analysis).
- Network failures: forms surface errors; the progress screen polls with a step-chained API.
- Duplicate submissions: pending states disable the submit buttons.

## 3. HTTPS and security headers

**Verified in production (apexa.vercel.app, 19 Dec 2026):**
- HTTPS active with a Vercel-managed certificate.
- `http://apexa.vercel.app` -> `308` redirect to `https://apexa.vercel.app/`.
- Present: `Strict-Transport-Security: max-age=31536000`, `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy: camera=(), microphone=(), geolocation=()`.
- Authenticated responses: `Cache-Control: private, no-cache, no-store, max-age=0, must-revalidate`.

**Added now:** `Content-Security-Policy` (production builds only, so the dev server keeps HMR):
`default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob: https://*.supabase.co; font-src 'self' data:; connect-src 'self' https://*.supabase.co wss://*.supabase.co; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'`.

Verified against a local production server (`pnpm start --port 3001`): the header is served, `/builder` loads with **zero console errors**, and the browser reaches Supabase only through the allowed sources. `'unsafe-inline'` for scripts/styles remains because Next.js injects inline bootstrap scripts and the A4 preview uses an inline `<style>`; a nonce-based policy is the documented next step.

**Not hardcoded:** no production domain is baked into config; Vercel provides the canonical HTTPS URL and Supabase redirect URLs are configured in the Supabase dashboard (Site URL / Redirect URLs must be set to the deployed HTTPS origin - a dashboard step, not code).

## 4. Security findings

- Verified: no service-role or Gemini key in client code - secrets are read only in server modules (`src/lib/supabase/admin.ts`, `src/lib/llm`), and `.env.local` is git-ignored.
- RLS isolation is tested against live Supabase (AC-09).
- Input validation: Zod on all API boundaries and LLM output; file magic-byte validation plus size limit for resume uploads.
- Open redirects: the `/login` redirect only follows `next` values that start with a single `/`.
- Remaining: `pnpm audit` was not run exhaustively in this session; Vercel/Supabase dashboard settings (redirect URLs, domain) require the owner.

## 5. Performance findings and optimisations

- The analysis pipeline is step-chained (one stage per request) with a durable Postgres LLM cache keyed by the redacted resume hash, so repeat resumes skip the LLM entirely.
- PDF/Word export libraries (`pdf-lib`, `docx`) are dynamically imported only when the user exports.
- The ATS inspector drawer is now dynamically imported (`ssr: false`) so it is not part of the builder's initial bundle.
- Server Components are the default; client boundaries are limited to interactive components.
- Charts and admin modules remain client components (they need interactivity); lazy-loading them further was not validated in this session.

**Measurements (no before/after claim for the lazy import - the dev-server numbers were inconclusive):**
- `/builder` on a local production server: **856 KB decoded JS, 15 scripts** (dev server: ~7.3 MB decoded).
- Repeat analysis of the same resume hits the LLM cache (measured 0 additional LLM calls in the cached path).
- No Lighthouse run was performed in this session, so no Lighthouse score is claimed.

## 6. Test results

- `pnpm lint` - clean
- `pnpm typecheck` - clean
- `pnpm test` - 22 files, 181/181 passed
- `pnpm build` - production build succeeds
- Browser checks: 404 page, CSP header, builder page under CSP with zero console errors

## 7. Remaining limitations and production dashboard configuration

- Set Supabase Auth **Site URL** and **Redirect URLs** to the deployed HTTPS origin(s) in the Supabase dashboard.
- Attach the final custom domain in Vercel when confirmed; nothing is hardcoded.
- Upgrade the CSP to nonce-based to remove `'unsafe-inline'`.
- Lighthouse/bundle-budget CI and `pnpm audit` review remain roadmap items.
- The Vercel MCP server needs the user's `/mcps` sign-in.

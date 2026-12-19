# Apexa AI - Authentication, Authorization & URL Protection Audit

Version 1.0 - 19 December 2026 - Apexa AI Resume Analyzer (PS-08)

## 1. Summary of security features

Apexa already ran on Supabase Auth (no second auth system was created). This audit verified the existing architecture and added the missing pieces rather than rebuilding it.

**Verified as already implemented**
- Secure registration/login (`signUp`/`signInWithPassword` server actions with server-side password validation), email verification via Supabase, secure logout, and session persistence/refresh (`@supabase/ssr` cookies, refreshed by `src/proxy.ts` on every request).
- Server-side authorization: every API route calls `getSessionUser()`; protected layouts (`(app)/layout.tsx`, `admin/layout.tsx`) redirect unauthenticated/non-admin users; `src/proxy.ts` guards protected prefixes and all `/api` routes.
- Admin authorization is checked on the server only (`src/lib/admin/guard.ts`: `ADMIN_EMAILS` bootstrap or `profiles.role === "admin"`), never from frontend state.
- RLS on user tables, tested against the live Supabase project (AC-09); storage buckets are separated (private resumes, public avatars); the service-role key is used only in server modules.
- Safe redirects: every `next` parameter must start with a single `/` (login action, auth callback, login page).
- IDOR: analysis/profile repositories always scope by the authenticated user id; a foreign id returns NOT_FOUND.
- Security headers: HSTS, nosniff, X-Frame-Options, Referrer-Policy, Permissions-Policy, and (this round) a production CSP.

**Added in this audit**
- Forgot-password and set-new-password pages, with the recovery link returning through `/auth/callback?next=/reset-password` (always an internal path).
- The reset request shows the same confirmation whether or not the account exists (no account enumeration).
- Password reset validates length, letter+digit and confirmation match on the server before calling Supabase.
- "Forgot password?" link on the sign-in form.
- Extended the proxy's protected prefixes to every authenticated area (`/builder`, `/improve`, `/templates`, `/profile`, `/admin`) as defence in depth on top of layout guards.

## 2. Files

**Created:** `src/app/(auth)/forgot-password/page.tsx`, `src/app/(auth)/reset-password/page.tsx`, `docs/APEXA_AUTH_SECURITY_AUDIT.md`.
**Modified:** `src/app/actions/auth.ts` (`requestPasswordReset`, `updatePassword`), `src/components/auth/login-form.tsx` (forgot link), `src/proxy.ts` (protected prefixes).
**Removed:** none.

## 3. Database migrations and RLS

No migration was needed: existing RLS policies already restrict rows to `auth.uid()` and the admin role lives in `profiles.role`. No policy was changed or disabled by this audit. Password reset uses Supabase Auth's built-in recovery flow, which needs no schema change.

## 4. Environment variables

No new variables. Existing: `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY` (server only), `ADMIN_EMAILS`, plus the LLM/GitHub keys. Secrets stay in `.env.local`/Vercel and are never committed.

## 5. Manual Supabase dashboard configuration

- **Authentication > URL Configuration:** Site URL and Redirect URLs must include the deployed HTTPS origin plus `http://localhost:3000` for development, otherwise the password-reset email link will not return to `/reset-password`.
- **Authentication > Providers:** Email enabled (Google optional).
- **Authentication > Rate limits:** Supabase's built-in limits on sign-in/sign-up remain the brute-force protection; raise the email limit only if a demo needs several resets.

## 6. Vulnerabilities discovered and fixed

| Issue | Severity | Fix |
|---|---|---|
| No password-reset UI despite Supabase supporting it | Medium (account lockout, support burden) | Full forgot/reset flow added |
| Proxy protected only 3 route prefixes (other areas relied solely on layout redirects) | Low (defence in depth) | All authenticated prefixes listed |

No privilege-escalation path was found: admin checks are server-side and role rows are written only through service-role server code.

## 7. Test results

- `pnpm typecheck` / `pnpm lint` / `pnpm test` / `pnpm build` - see the final summary line of this document as updated in the commit message.
- Existing RLS and pipeline integration tests cover cross-user access and continue to pass locally with Supabase secrets.
- Manual checks performed earlier this session: signed-in `/login` redirects to the profile; foreign analysis ids return NOT_FOUND; anonymous `/api` requests get 401 from the proxy.

## 8. Remaining risks

- Email-verification enforcement depends on the Supabase project setting ("Confirm email"); enable it in the dashboard if it is off.
- Recovery email delivery depends on Supabase's SMTP configuration (default sender is rate limited).
- No CAPTCHA on sign-up; Supabase rate limits are the only protection.
- The session cookies are HttpOnly/Secure/SameSite as set by `@supabase/ssr`; cookie flags were reviewed in code, not re-measured in the browser this session.
- CSP still allows `'unsafe-inline'` for scripts/styles (Next.js inline bootstrap); nonce-based CSP is the documented next step.
- `pnpm audit` review is still pending.

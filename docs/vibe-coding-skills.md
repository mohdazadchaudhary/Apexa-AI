# Vibe Coding Skills

The skills that actually decide the outcome when building software with AI.
Distilled for this project, but generally applicable.

## 1. Spec first, code second (highest leverage)
- Write a short, precise spec before prompting: goal, inputs/outputs, edge cases, acceptance criteria. This repo does that in `docs/` and `tasks/TASKS.md` - that discipline is why chunks go smoothly.
- One chunk, one goal. Small diffs are easy to review; big prompts hide silent mistakes.

## 2. UI
- **Design vocabulary** - know what you want (spacing, hierarchy, states) or you get generic AI UI. Steal from great products (Linear, Stripe, Vercel).
- **Component thinking** - build primitives first (button, input, card), then compose pages. shadcn/ui provides this.
- **State coverage** - always specify empty / loading / error / success states; AI forgets them unless told.
- **Responsive + a11y basics** - 360 px check, labels on inputs, not colour-only signals, keyboard flow, back control on every sub-view.
- **Charts** - declare the data shape first, then render (Recharts), and provide a table fallback.

## 3. Backend
- **API design** - consistent shapes (`{ error: { code, message } }`), correct status codes, validation at the boundary (Zod).
- **Data modelling** - get the schema right early; RLS/own-row policies and indexes matter more than clever code.
- **Auth and sessions** - understand cookies vs tokens, server vs client clients.
- **Error handling** - never trust external services (LLM, GitHub): timeout, retry once, fallback, never crash the request.
- **Idempotency and caching** - hash inputs, cache results, rate-limit per user.

## 4. AI / LLM
- Prompt with structure: role, task, schema, constraints, examples, untrusted-data delimiters.
- Always validate output (Zod) - treat the model as an unreliable parser, not an oracle.
- Keep the model out of math: deterministic code for scores, LLM for reading and writing.
- Redact PII before external calls; log prompts, never personal data.

## 5. Engineering hygiene
- **Testing** - unit tests on pure logic, one integration test per risky path.
- **Git discipline** - small commits, one chunk per branch, conventional messages.
- **Debugging** - read the error, reproduce minimally, fix the root cause.
- **Review** - read every AI diff before merging. "Vibe" is not "blind".
- **Environment literacy** - understand every config file (tsconfig, eslint, proxy) enough to explain it.

## 6. Soft skills that decide outcomes
- Decomposition: big idea -> chunks -> order by dependency.
- Precise prompting: constraints beat wishes.
- Taste: knowing when output is "fine" vs "good".
- Persistence: iterate on failures instead of starting over.

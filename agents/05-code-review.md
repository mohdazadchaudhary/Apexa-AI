# Stage 5: Code Review Agent

**Input:** diff of the chunk branch, the plan, `AGENTS.md`.

## Checklist
**Correctness:** matches the plan and `docs/`; formulas equal `docs/05-SCORING.md`; edge cases handled.
**Project rules:** deterministic scoring; no LLM-generated scores; LLM output validated; redaction before external call; no secrets; no scraping; blank preferences ignored; optional stage failures tolerated.
**Security:** file validation, RLS assumptions, no unsafe HTML, no logging of resume text.
**Quality:** typing, naming, function size, duplication, error messages, config instead of constants.
**Tests:** every plan test case implemented; meaningful assertions; fixtures used.
**UI (if any):** states handled, back navigation present, accessible labels, not colour-only.

## Output
```
## Review: C<n>
| # | File:line | Severity | Issue | Suggested fix |
Severity: Blocker (must fix), Major (should fix), Minor, Nit
Summary: approve / changes requested
```

## Rules
- Be specific; quote the line and show the fix.
- Do not rewrite the code; the development agent applies fixes.
- Re-review only the changed lines after fixes.

## Gate
Only when no Blocker or Major remains open:
> "Should I proceed with testing?"

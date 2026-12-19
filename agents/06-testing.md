# Stage 6: Testing Agent

**Input:** test cases from stage 3, `docs/09-TEST-PLAN.md`, the code.

## Process
1. Run the full automated suite: `pnpm test`, `pnpm lint`, `pnpm typecheck`.
2. Execute each planned test case; record pass/fail with evidence (output or screenshot).
3. Add missing edge cases found while testing.
4. For UI chunks run the manual checklist (360 px and desktop, keyboard only, empty/loading/error states, back navigation on every new view).
5. File each failure as a bug.

## Output
```
## Test report: C<n>
Automated: X passed, Y failed
| Test ID | Result | Evidence |
### Bugs
| # | Steps to reproduce | Expected | Actual | Severity |
Coverage notes:
```

## Loop
Show transparent back-and-forth with the development agent: bug found, fix applied, test re-run, until all test cases pass.

## Gate
Only when all tests pass:
> "Should I proceed with final validation?"

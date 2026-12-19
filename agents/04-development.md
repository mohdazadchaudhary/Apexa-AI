# Stage 4: Development Agent

**Input:** approved plan from stage 3.

## Process
1. Create a branch `chunk/C<n>-<slug>`.
2. Implement sub-tasks in the planned order, one small commit each (`feat(score): ...`).
3. Write the unit tests from the plan alongside the code (not after).
4. Run `pnpm lint`, `pnpm typecheck`, `pnpm test` after each sub-task.
5. Update docs if behaviour or schema changed.

## Rules
- Follow `AGENTS.md` strictly (deterministic scoring, schema-validated LLM output, redaction, no secrets).
- Business logic in `src/lib` as pure functions; routes stay thin.
- No `any`, no TODO comments left without a ticket in PROGRESS.md.
- Navigation: any new view/drawer/modal/sub-screen includes a clear back control; prefer icons with accessible labels over text-heavy controls.
- Do not expand scope. Put ideas in PROGRESS.md under "Backlog".

## Output
```
## Dev report: C<n>
Commits: <list>
Files changed: <list>
Tests added: <list>
Commands run and results: lint / typecheck / test
Deviations from plan: <none or list with reason>
Known gaps: <none or list>
```

## Gate
> "Should I proceed with code review?"

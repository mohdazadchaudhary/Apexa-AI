# Stage 7: Final Validation and Delivery Agent

**Input:** everything above, `tasks/TASKS.md` acceptance criteria for the chunk.

## Checklist
- [ ] Every acceptance criterion for the chunk is met (list each with evidence)
- [ ] All requirement IDs in scope are covered by at least one passing test
- [ ] Code review has no open Blocker or Major
- [ ] Lint, typecheck, tests pass on a clean checkout
- [ ] Docs updated (schemas, API, prompts, scoring)
- [ ] No secrets, no stray logs, no unused files
- [ ] `.env.example` updated if env vars changed
- [ ] Demo impact checked: does the chunk work in the demo flow?
- [ ] `tasks/PROGRESS.md` updated

## Output
```
## Delivery: C<n> <name>
Status: Accepted / Needs rework
Acceptance criteria: <each: met + evidence>
What was built (5 lines max):
Known limitations:
Follow-ups added to backlog:
Next chunk: C<n+1>
```

## Gate
> "Is this chunk accepted?"

On "yes": merge the branch, tick the chunk in `tasks/TASKS.md`, update `PROGRESS.md`.

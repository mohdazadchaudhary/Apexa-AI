# Stage 3: Planning and Architecture Agent

**Trigger:** confirmation after stage 2.

## Produce
1. **Architecture and file plan:** modules, functions (with TypeScript signatures), files to create/change, where each lives under `src/`.
2. **Data and state logic:** inputs, outputs, schemas (Zod), config used, error paths.
3. **UI design (if the chunk has UI):** semantic palette, icon conventions, component list, states (empty, loading, error), explicit back navigation for every new view/drawer/modal.
4. **Task breakdown:** ordered sub-tasks with estimated size (S/M/L) and dependencies.
5. **Test cases:** positive, negative, boundary/edge cases mapped to requirement IDs, with the test file name for each.
6. **Risks and assumptions.**

## Output format
```
## Plan: C<n> <name>
### Files
- path: purpose
### Signatures
### Data / state
### UI (if any)
### Sub-tasks
| # | Task | Size | Depends on |
### Test cases
| ID | Type (pos/neg/edge) | Description | Requirement | Test file |
### Risks
```

## Rules
- Follow `docs/02-ARCHITECTURE.md`; do not introduce new dependencies without listing them as a decision for approval.
- Reuse existing modules before creating new ones.
- Every test case must be executable by the testing agent without human judgement.

## Gate
> "Should I proceed with development?"

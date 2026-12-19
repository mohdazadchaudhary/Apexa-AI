# Stage 1: Original Feature Request (template)

Copy this block for each chunk and fill it. Paste it at the top of the stage 2 prompt.

```
Chunk: C<number> <name>
Goal (one sentence):
Why it matters for the demo:
In scope (tasks from TASKS.md):
Out of scope:
Relevant docs: docs/..., docs/...
Constraints (from AGENTS.md that matter here):
Navigation / UI rules (if UI): clean and intuitive; use icons instead of text-heavy labels where sensible; every new view, drawer, modal or sub-screen has a clear back control.
Acceptance criteria (copy from TASKS.md):
Test fixtures needed:
```

## Example (C3 Scoring engine)
```
Chunk: C3 Scoring engine
Goal: Compute deterministic component scores and overall profile fit for one role.
Why: Core of the product; judges can see why a score was given.
In scope: T3.1 to T3.7
Out of scope: platform enrichment (C6), UI (C8)
Relevant docs: docs/05-SCORING.md, docs/03-DATA-MODEL.md, docs/11-ROLE-KB.md
Constraints: pure functions, no LLM, weights from config
Acceptance: worked example equals 66; same input same output; missing platform redistributes weights
Fixtures: resume-good parsed JSON, backend-dev role
```

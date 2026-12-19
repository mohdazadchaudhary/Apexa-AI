# Agent Workflow

Seven stages per chunk, each ending with a **gate**. The next stage starts only after the gate answer is "yes". Work one chunk from `tasks/TASKS.md` at a time.

| # | Stage | File | Output | Gate question (end the stage with this exact line) |
|---|---|---|---|---|
| 1 | Original feature request | 01-feature-request-template.md | Filled request for the chunk | (none; human fills) |
| 2 | Requirement analysis | 02-requirement-analysis.md | Workflow insights, feature summary, high-level approach | "Should I proceed with generating the detailed technical plan and test documentation?" |
| 3 | Planning and architecture | 03-planning-architecture.md | Technical plan + test cases | "Should I proceed with development?" |
| 4 | Development agent | 04-development.md | Code + unit tests, small commits | "Should I proceed with code review?" |
| 5 | Code review agent | 05-code-review.md | Review report with severities | "Should I proceed with testing?" (only when no Blocker/Major open) |
| 6 | Testing agent | 06-testing.md | Test run report, bug list | "Should I proceed with final validation?" (only when all tests pass) |
| 7 | Final validation and delivery | 07-final-validation.md | Acceptance checklist, summary, PROGRESS update | "Is this chunk accepted?" |

## Loops
- Review finds Blocker/Major: go back to stage 4, then re-review.
- Tests fail: go back to stage 4, then re-run stages 5 and 6 for the changed files.
- Show the back-and-forth openly; iterate until all test cases pass.

## Shared rules
- Read `AGENTS.md`, `README.md` and the relevant `docs/*` files before starting.
- Do not change schemas or formulas defined in `docs/` without updating the doc in the same commit and flagging it in the stage output.
- Keep outputs short and structured; no long prose.
- Record status in `tasks/PROGRESS.md` at the end of every stage.

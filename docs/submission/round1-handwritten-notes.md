# Round 1 - Original Notes (transcribed)

Handwritten brainstorm for PS-08, transcribed from the notebook photo.
The same content is reflected in `README.md` and `docs/`.

## Problem statement

**PS-08 AI Resume Analyzer**

> Build a tool that reviews a resume against a selected job role, highlights
> relevant skills, and suggests improvements.

## Main features

### 1. Review against role

"Collect data from resume, career webpages and compare (evaluate) on the basis of"
(salary expectation)

- a. Relevant skills, experience, projects, etc.
- b. Generate the score on the basis of this profile

### 2. New suggestions for improving the resume score

- a. Relevant keywords
- b. College-based extra points
- c. Platform-based evaluation (GitHub, Figma, LinkedIn etc.)
- d. A detailed report on the resume/profile (charts, graphs, pie charts) etc.

## Where each item lives today

| Note | Implemented as |
|---|---|
| Review against role | Role KB (`docs/11-ROLE-KB.md`) + scoring (`docs/05-SCORING.md`) |
| Salary expectation | Minimum requirements / preferences (`docs/03-DATA-MODEL.md`) |
| Skills, experience, projects | Parsed resume + component scores |
| Score on profile basis | Weighted profile fit with breakdown |
| Relevant keywords | Keyword scorer + suggestion list |
| College extra points | College component, capped at 5% weight |
| Platform evaluation | GitHub REST API; LinkedIn as pasted text; Figma as a link |
| Detailed report | Report page with gauge, radar, donut and bar charts (`docs/07-UI-SPEC.md`) |

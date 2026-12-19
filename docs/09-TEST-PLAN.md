# 09 Test Plan

## Tools
Vitest (unit, integration), Playwright (optional E2E), fixtures in `tests/fixtures/`.

## Fixtures
| File | Purpose |
|---|---|
| resume-good.pdf | Strong backend resume, clean text |
| resume-fresher.pdf | Student, 2 projects, no experience |
| resume-docx.docx | DOCX path |
| resume-scanned.pdf | Image-only, expects SCANNED_FILE |
| resume-injection.pdf | Contains prompt-injection text |
| llm-bad-json.txt | Malformed LLM replies for retry/fallback tests |
| github-sample.json | Recorded GitHub API responses |

## Unit tests (must exist)
| Area | Cases |
|---|---|
| extract | PDF, DOCX, empty, under 200 chars, whitespace normalisation |
| redact | Email, phone formats (+91, spaces, dashes), name removal, no false removal of skills |
| synonyms | JS/JavaScript, ReactJS/React, case, punctuation |
| score.skills | All match, none, only good, empty role lists |
| score.projects | No projects, metrics/links bonus, cap at 100 |
| score.experience | Zero months, over full marks |
| score.keywords | Phrase match, case-insensitive |
| score.platform | Missing platform redistributes weight to sum 1 |
| score.overall | Worked example equals 66 |
| match.preference | Each factor meets / close / fails; blank factor ignored; all blank gives null |
| match.rank | Must-have fail excluded; ties broken by title; fewer than 3 passing |
| parse.validate | Valid JSON, missing fields, extra fields, fences |
| llm.retry | Bad JSON once then good; bad twice then fallback |

## Integration tests
| ID | Scenario | Expected |
|---|---|---|
| IT-01 | Valid resume + role end to end (LLM mocked) | status completed, report present |
| IT-02 | Same inputs twice | identical scores |
| IT-03 | No GitHub provided | analysis completes, platform weight 0 |
| IT-04 | GitHub 404 / rate limit | analysis completes with notice |
| IT-05 | LLM down, cache empty | fallback parser used, completes |
| IT-06 | Must-have salary above all roles | closest roles shown with note |
| IT-07 | Other user's analysis id | 404 |
| IT-08 | Injection resume | score unchanged vs clean equivalent |
| IT-09 | 6th analysis within an hour | 429 |

## Manual / UI checks
- Form on 360 px and desktop; keyboard-only completion.
- Charts render with empty and full data.
- PDF export contains all sections.
- Privacy notice visible before upload.

## Acceptance criteria
| ID | Criterion |
|---|---|
| AC-01 | Valid upload + role gives completed report with score and breakdown |
| AC-02 | Same input gives same score |
| AC-03 | Suggestions valid and contain bullets, rewrites, keywords |
| AC-04 | Role failing must-have is excluded or flagged |
| AC-05 | Top 3 roles shown with % and preferences met |
| AC-06 | Report contains gauge, radar, donut, bars |
| AC-07 | Works without platform links |
| AC-08 | Personal data absent from LLM payload (log-free check via test spy) |
| AC-09 | User cannot read another user's analysis |
| AC-10 | Scanned file gives clear message, no crash |

## Exit criteria for the demo
All Must tests pass, no critical open bugs, demo sample pre-run and cached.

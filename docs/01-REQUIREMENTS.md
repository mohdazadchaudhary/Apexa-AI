# 01 Requirements

Priority: **M** Must, **S** Should, **C** Could.

> Scope note: these requirements are the PS-08 hackathon MVP of the Apexa AI platform. The full product PRD (skill verification, roadmap, interviews, coach, QR profile, job matching) is in `docs/submission/`; those are later phases, not this build.

## Functional requirements

### Auth
| ID | Requirement | P |
|---|---|---|
| FR-AUTH-01 | Sign in / register by email or social provider | M |
| FR-AUTH-02 | A user can access only their own analyses | M |
| FR-AUTH-03 | Sign out | M |
| FR-AUTH-04 | Delete account and all data | S |

### Input
| ID | Requirement | P |
|---|---|---|
| FR-IN-01 | Accept PDF and DOCX resumes | M |
| FR-IN-02 | Reject files over 5 MB or wrong type with a clear message | M |
| FR-IN-03 | User selects a target role | M |
| FR-IN-04 | Optional GitHub username/URL | S |
| FR-IN-05 | Optional pasted LinkedIn text and other links | S |
| FR-IN-06 | Optional minimum requirements: salary, locations + remote toggle, hours type, workload | M |
| FR-IN-07 | Each requirement has a must-have toggle | M |
| FR-IN-08 | Blank requirement fields are not applicable | M |

### Extraction and parsing
| ID | Requirement | P |
|---|---|---|
| FR-EXT-01 | Extract text from text-based PDF/DOCX | M |
| FR-EXT-02 | Normalise whitespace and bullets | M |
| FR-EXT-03 | Under 200 characters extracted: tell user the file may be scanned | M |
| FR-EXT-04 | Scan detected: OCR fallback via the multimodal LLM, then continue the pipeline | S |
| FR-PAR-01 | Redact name, email, phone before external LLM call | M |
| FR-PAR-02 | Produce structured resume JSON (see 03-DATA-MODEL) | M |
| FR-PAR-03 | Validate parser output with Zod | M |
| FR-PAR-04 | On invalid JSON: retry once, then rule-based fallback | M |
| FR-PAR-05 | Normalise skills with a synonym table | M |

### Roles and scoring
| ID | Requirement | P |
|---|---|---|
| FR-ROLE-01 | 8 to 10 roles in configuration | M |
| FR-ROLE-02 | Each role has must skills, good skills, keywords, salary range, work modes, hours, workload, weights | M |
| FR-SCO-01..05 | Component scores: skills, projects, experience, keywords, college (max 5%) | M |
| FR-SCO-06 | Overall profile fit 0 to 100 as weighted sum | M |
| FR-SCO-07 | Store and show component breakdown | M |
| FR-SCO-08 | Deterministic scoring | M |
| FR-SCO-09 | No platform data: redistribute platform weight | M |

### Platform
| ID | Requirement | P |
|---|---|---|
| FR-PLT-01 | GitHub: repos, languages, stars, recent activity, README presence | S |
| FR-PLT-02 | Platform score from relevance, activity, quality, language match | S |
| FR-PLT-03 | Handle rate limits and missing profiles without failing | M |
| FR-PLT-05 | No scraping of prohibited sites | M |

### Suggestions
| ID | Requirement | P |
|---|---|---|
| FR-SUG-01 | Matched and missing keywords | M |
| FR-SUG-02 | Bullet-point improvement suggestions | M |
| FR-SUG-03 | Rewritten bullets using only facts in the resume | M |
| FR-SUG-04 | Skill gaps with reasons | S |
| FR-SUG-06 | Validate suggestions against schema | M |
| FR-SUG-07 | Tailored resume variant for the target role: rewritten bullets and summary, exportable from the report | S |

### Matching
| ID | Requirement | P |
|---|---|---|
| FR-MAT-01 | Profile fit for every role | M |
| FR-MAT-02 | Preference fit from user minimums | M |
| FR-MAT-03 | Each requirement marked meets / close / fails | M |
| FR-MAT-04 | Must-have failure excludes or flags role | M |
| FR-MAT-05 | ranking = 0.8 x profile + 0.2 x preference | M |
| FR-MAT-06 | Show top 3 roles with % and preferences met | M |
| FR-MAT-07 | If none pass, show closest with explanation | M |

### Report and data
| ID | Requirement | P |
|---|---|---|
| FR-REP-01..06 | Gauge, radar, donut, keyword bars, top-3 bars, preference table | M |
| FR-REP-07 | Platform evidence panel | S |
| FR-REP-08 | PDF export | C |
| FR-HIS-01 | History list | C |
| FR-HIS-02 | Delete an analysis and its file | S |
| FR-STA-01 | Statuses: queued, extracting, parsing, enriching, scoring, suggesting, completed, failed | M |
| FR-STA-02 | UI updates progress at least every 3 s | M |

## Non-functional requirements
| ID | Requirement |
|---|---|
| NFR-PERF-01 | Median analysis under 45 s |
| NFR-PERF-03 | Scoring + matching under 1 s (no network) |
| NFR-SEC-01..06 | HTTPS, row level security, secrets server-side, file validation, prompt-injection mitigation, rate limiting |
| NFR-PRI-01..04 | Redaction before LLM, privacy notice, deletion, no unredacted data to free-tier providers |
| NFR-REL-01..04 | 95% completion, optional stage failure tolerated, LLM retry, caching by resume hash + role |
| NFR-USA-01..03 | First-time use without help, not colour-only, keyboard accessible |
| NFR-MNT-01..03 | Config separate from code, LLM adapter, unit tests on scoring |

## Out of scope
Job applications, job portal integration, LinkedIn scraping, native mobile apps, non-English resumes, handwriting OCR. (Future scope: the AI job search framework - see the backlog in `tasks/TASKS.md`.)

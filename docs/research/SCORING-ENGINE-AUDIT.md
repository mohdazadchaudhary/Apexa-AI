# Apexa AI - Scoring Engine Audit & Proposed Methodology

Version 1.0 - 19 December 2026 - companion to `docs/05-SCORING.md` and `docs/research/MASTER-RESEARCH.md`

## 1. Purpose and method

This audit documents the scoring engine exactly as implemented, checks its mathematics, and records only the improvements that survived a before/after benchmark. The rules of the exercise:

- No weight was changed. Weights are product choices defined in `src/config/weights.json` (validated to sum to 1) and are not empirically estimated validity coefficients.
- A change was implemented only when a test reproduced a defect and the benchmark showed the intended effect on the same fixture dataset.
- Every claim below is traceable to a file, a formula, or a benchmark row.

Code inspected: `src/lib/score/*` (index, weights, skills, projects, experience, keywords, college, platform, schema), `src/lib/config/*`, `src/lib/match/*`, `src/lib/parse/*`, `src/lib/pipeline/index.ts`, `src/lib/report/index.ts`, `src/lib/resume/jd-match.ts`, `src/config/*.json`, `tests/unit/score.test.ts`, `tests/unit/match.test.ts`, `tests/bench/scoring-benchmark.test.ts`.

## 2. Current scoring engine (as implemented)

### 2.1 Dimensions and weights

| Component | Default weight | Source |
|---|---|---|
| skills | 0.35 | `src/config/weights.json` |
| projects | 0.20 | `src/config/weights.json` |
| experience | 0.15 | `src/config/weights.json` |
| platform (GitHub) | 0.15 | `src/config/weights.json` |
| keywords | 0.10 | `src/config/weights.json` |
| college | 0.05 | `src/config/weights.json` |

`WeightsSchema` rejects any weight set that does not sum to exactly 1 (`src/lib/config/schemas.ts`). A per-role override is optional but must set every component and also sum to 1.

### 2.2 Normalisation and aggregation

```
profileFit = round( clamp( sum_component( component * weight_used[component] ), 0, 100 ) )
```

- Each component returns 0-100 (`roundScore` rounds and clamps).
- `resolveWeights` drops unavailable components (currently only platform) and rescales the rest to sum to 1, so the aggregate is a convex combination: if every component is in [0, 100], `profileFit` is in [0, 100]. This is covered by a 100-case seeded property test in the benchmark.
- Rounding happens once per component and once for the aggregate; the documented worked example (66) is asserted by a test and is unchanged.

### 2.3 Component formulas

**Skills** (`src/lib/score/skills.ts`)
```
(1.0*matchedMust + 0.5*matchedGood) / (totalMust + 0.5*totalGood) * 100
```
- Resume skills are canonicalised through `synonyms.json` and lowercased into a `Set` (duplicates cannot inflate).
- `"Java or Node.js"` counts when either alternative is present.
- Empty role skill lists return 0 (guarded denominator).

**Projects** (`src/lib/score/projects.ts`)
```
per project: overlap = |project.tech ∩ (must ∪ good)| / |must ∪ good|
             points  = overlap*70 + (has_metrics ? 15 : 0) + (link ? 15 : 0)
projects = min(100, average(top 3) * (1 + 0.1*(min(count,3)-1)))
```

**Experience** (`src/lib/score/experience.ts`)
```
relevantMonths = sum of months where title or bullets contain a role keyword (whole-word)
experience     = min(100, relevantMonths / fullMarksMonths * 100)   // default 12
```
A job's months are counted once even if several keywords match it.

**Keywords** (`src/lib/score/keywords.ts`)
```
matched / role.keywords.length * 100
```
Whole word or phrase, case-insensitive, via `(^|[^a-z0-9])phrase([^a-z0-9]|$)` with the phrase regex-escaped. `"react"` does not match `"reactive"`.

**College** (`src/lib/score/college.ts`)
Substring match against the configured tier list; unknown or missing college = `defaultScore` (50).

**Platform** (`src/lib/score/platform.ts`)
```
0.30*relevantRepos + 0.25*activity + 0.20*quality + 0.25*languageMatch
relevantRepos = min(100, reposInRoleLanguages / 3 * 100)
activity      = min(100, recentCommits90d / 30 * 100)
quality       = readmeRatio * 100
languageMatch = role-language share of repos
```
Missing or failed GitHub data yields `platform = null` and its weight is redistributed; a failed fetch is never counted as evidence.

### 2.4 Semantic matching logic

There is **no embedding-based semantic matching in the production scoring path**. What exists is:

- Exact skill matching after synonym canonicalisation (`src/config/synonyms.json`).
- Whole-word keyword matching in raw resume text.
- The LLM parser, which may map wording to a canonical skill name, but only through Zod-validated structured output.
- In the builder, `analyzeJobDescription` (`src/lib/resume/jd-match.ts`) also matches exact phrases (with `+`, `#`, `.` allowed inside terms, so `C++` and `Node.js` work).

The proposed semantic component is specified in `docs/research/MASTER-RESEARCH.md` section 11 and is **not implemented** - deliberately, until a validated threshold exists.

### 2.5 Duplicate counting

| Path | Behaviour |
|---|---|
| Resume skills | Deduplicated by canonical lowercase name (`Set`) - a skill listed three times counts once. |
| Role keywords | Iterated once per configured keyword; a repeated keyword in the resume text cannot inflate the score. |
| Experience | Per job: months added once if any keyword matches. |
| Projects | Sorted, top 3 only, count multiplier capped at 3 projects. |
| Preferences | Each factor evaluated once; blank factors are removed before evaluation. |

### 2.6 Missing-data handling

| Situation | Behaviour |
|---|---|
| No GitHub data / failed fetch | Platform weight dropped, others rescaled (never scored 0). |
| No college | Default tier score (50), weight stays 5%. |
| Blank preference fields | Dropped in `normalisePreferences`, never penalised. |
| Empty projects / experience / skills | Component returns 0 (guarded). |
| Empty role keyword list | Keywords component 0 (guarded). |
| Platform languages empty | `languageMatch` 0 (guarded divide). |

### 2.7 Edge cases (verified)

| Input | Outcome |
|---|---|
| Empty resume object, empty text | All components 0 except college = 50; weights sum to 1. |
| Role with no must/good skills | Skills = 0 (no division by zero). |
| All-zero weights for available components (role override weighted only on platform, platform missing) | **Was 0 for every component (silent zero). Fixed: defaults are used.** |
| `"JavaScript Developer"` against keyword `"Java"` | **Was counted as Java experience. Fixed: whole-word matching, 0.** |
| Very long resume text | Same score as repeated calls; keywords counted once each. |
| Malformed JD in builder | Score null, no crash (tested). |
| Duplicate skills with different casing | Counted once. |
| Rounding | Each component rounded once; aggregate rounded once; monotone within ±0.5 per component. |

## 3. Mathematical consistency, explainability, testability

**Consistency.** The aggregate is a convex combination after renormalisation, so it is bounded and monotone in every component. The one inconsistency found was the zero-total weight case (fixed). The experience substring match was inconsistent with the keywords component's whole-word rule (fixed). Remaining documented quirks are structural, not arithmetic:

- **Projects are structurally capped.** Because the overlap denominator is the full role requirement set, a project with all of its 5 technologies matching a 20-requirement role earns 5/20*70 = 17.5 plus the 30 bonus points = 47.5, and the top-3 multiplier caps at 1.2, so typical resumes cannot approach 100. This is documented behaviour (`docs/05-SCORING.md`), so it was not changed - but it means the 0.20 project weight is effectively smaller than it appears for most candidates. Proposed alternative for validation: `overlap = matches / max(1, min(|project.tech|, |requirements|))`, which would need a full re-benchmark and a product decision.
- **Platform proxies are weaker than their labels.** `languages` are counts of repos per primary language (the doc says "bytes"), `recentCommits90d` counts repositories updated in 90 days (not commits), and `readmeRatio` is a constant 0.5 estimate when any repos exist (`src/lib/platform/client.ts`). These are honest proxies only if the UI says so; the docs should be corrected. Improving them needs more GitHub API calls per repo, which conflicts with the optional-stage budget - proposed as a roadmap item, not implemented.

**Explainability.** `scoreProfile` returns every component, every weight used, matched/missing skills and keywords - the report can show exactly where each point came from. Gaps: the platform proxies above are not explained in the UI; there is no per-component confidence; and "ATS" labels conflated formatting compatibility with job relevance (see section 6).

**Testability.** All scoring functions are pure and deterministic (AC-02), and covered by unit tests: empty inputs, missing platform, blank preferences, synonyms, "or" alternatives, tie-breaking, worked example. Added in this round: whole-word experience cases, zero-total weights, college full names, a 100-case seeded property test, and 7 tests for the previously untested `jd-match.ts`.

## 4. Proposed methodology (evidence-based)

| Priority | Change | Evidence | Status |
|---|---|---|---|
| P1 | Experience keywords matched as whole words | Benchmark: collision fixture 100 -> 0; 7 of 8 fixtures unchanged | **Implemented** |
| P2 | Weight fallback when a role override zeroes all available components | Benchmark: legacy weight total 0 (score always 0) -> current total 1, skills 0.41 | **Implemented** |
| P3 | Separate ATS formatting compatibility from job-specific relevance in labels | Handbook 3.5/8.2 principle + WCAG "don't imply guarantees"; no metric change | **Implemented (copy)** |
| P4 | College full-name aliases | Test: "Indian Institute of Technology Bombay" scored 50 before, 100 after | **Implemented (data)** |
| P5 | Tests for the JD matcher | It is a pure function used by the builder with zero tests | **Implemented** |
| P6 | Real README/repo-size signals for the platform component | Requires per-repo API calls; cost vs value unproven | Proposed - roadmap |
| P7 | Projects overlap normalisation | Mathematical observation above; would change scores | Proposed - needs product decision |
| P8 | Embedding-based semantic component | Supported by literature (Resume2Vec, ATS pack) but unvalidated for Apexa's roles | Proposed - roadmap |

## 5. Benchmark report

Harness: `tests/bench/scoring-benchmark.test.ts` (runs with the normal suite). Same fixtures for legacy and current methods; legacy functions are frozen copies of the pre-change code.

**Dataset.** 8 resume fixtures (empty; short fresher; typical; duplicate skills; synonym skills; JavaScript title; unrelated experience; long resume) x 3 roles (two shipped roles + a Java role). 100 seeded random cases for range/determinism properties.

**Experience (legacy substring vs current whole-word), Java role:**

| Fixture | Legacy | Current |
|---|---|---|
| empty | 0 | 0 |
| short-fresher | 0 | 0 |
| typical | 50 | 50 |
| duplicate-skills | 50 | 50 |
| synonym-skills | 50 | 50 |
| collision-javascript-title | **100** | **0** |
| unrelated-experience | 0 | 0 |
| long-resume | 100 | 100 |

Only the false positive changed; genuine Java experience is still 100.

**Weights (pathological override, no platform data):**

| Method | Weight total | Skills weight |
|---|---|---|
| legacy | 0 | 0 |
| current | 1 | 0.41 (= 0.35/0.85) |

**Properties:** all 100 random cases produce components and a profileFit within 0-100, identical results on repeated runs, and weights summing to 1. The documented worked example remains 66.

No accuracy improvement is claimed for anything not in these tables.

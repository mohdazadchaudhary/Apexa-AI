# 05 Scoring and Matching

> Note: this is the role-fit score of the MVP. The platform-level "Apexa Score" (readiness: resume 20%, evidence 30%, assessment 20%, interview 20%, progress 10%) is defined in the PRD and belongs to a later phase.

All functions are pure and deterministic. Weights come from `src/config/weights.json` with per-role overrides in `roles.json`.

## Default weights
| Component | Weight |
|---|---|
| skills | 0.35 |
| projects | 0.20 |
| experience | 0.15 |
| platform | 0.15 |
| keywords | 0.10 |
| college | 0.05 |

If platform data is missing, drop its weight and rescale the others so they sum to 1. If a role override leaves zero weight for every available component, the defaults are used instead (so the score is never silently zeroed).

## Component formulas (each returns 0 to 100)
**Skills**
```
skill = (1.0 * matchedMust + 0.5 * matchedGood) / (totalMust + 0.5 * totalGood) * 100
```
Skill names are normalised through `synonyms.json` (JS = JavaScript, ReactJS = React) and compared case-insensitively.

**Projects**
```
per project: overlap = |project.tech ∩ (must ∪ good)| / |must ∪ good|
             points = overlap*70 + (has_metrics ? 15 : 0) + (link ? 15 : 0)
projects = min(100, average of top 3 project points * (1 + 0.1*(min(count,3)-1)))
```
No projects: 0.

**Experience**
```
relevantMonths = sum of months where title or bullets contain role keywords
experience = min(100, relevantMonths / role.fullMarksMonths * 100)
```
Keywords are matched as whole words (so "Java" does not match a "JavaScript Developer" title). `fullMarksMonths` default 12 for fresher roles.

**Keywords**
```
keywords = matchedKeywords / role.keywords.length * 100
```
Match on whole words or phrases in the resume text, case-insensitive.

**College**
```
college = tierScore(college)  // simple configurable list; unknown = 50
```
Weight max 5%. Shown as a credibility signal, never as a gate.

**Platform (GitHub)**
```
platform = 0.30*relevantRepos(0-100) + 0.25*activity(0-100) + 0.20*quality(0-100) + 0.25*languageMatch(0-100)
relevantRepos = min(100, relevantRepos / 3 * 100)
activity     = min(100, recentCommits90d / 30 * 100)
quality      = readmeRatio * 100
languageMatch= share of repo bytes in the role's languages
```

## Overall
```
profileFit = round( sum(component * weight) )
```

## Preference fit
For each applicable factor (non-blank):
| Factor | meets (1.0) | close (0.5) | fails (0.0) |
|---|---|---|---|
| salary | role.max >= min and role.min >= min | role.max >= min > role.min | role.max < min |
| location | role mode fits (remote ok, or city listed) | hybrid when user wants remote or vice versa | no overlap |
| hours | equal | flexible vs fixed (either direction) | shift vs fixed |
| workload | equal | one step apart | two steps apart |

```
preferenceFit = average of applicable results * 100   (null if no applicable factor)
```

## Ranking
```
if must-have factor fails: role.excluded = true
rankingScore = preferenceFit == null ? profileFit : 0.8*profileFit + 0.2*preferenceFit
```
Return top 3 non-excluded. If fewer than 3 or none, include closest excluded roles with `excluded: true` and a note.

## Worked example
Skills 80, projects 65, experience 40, platform 70, keywords 55, college 60:
`0.35*80 + 0.2*65 + 0.15*40 + 0.15*70 + 0.1*55 + 0.05*60 = 28 + 13 + 6 + 10.5 + 5.5 + 3 = 66`

## Test requirement
Every formula has unit tests including: empty inputs, missing platform, blank preferences, synonym handling, tie-breaking by title.

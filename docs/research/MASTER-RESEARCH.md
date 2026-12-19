# APEXA AI: MASTER RESEARCH & TECHNICAL ENHANCEMENT BLUEPRINT

Version 1.1 - 19 December 2026 - Apexa AI Resume Analyzer (PS-08)

## Abstract

Apexa AI reviews a resume against a target role, scores it with deterministic formulas and uses an LLM only to parse, rewrite and explain. This document reviews six supplied research sources - a psychometric meta-analysis (Sackett et al.), an employer study of "hidden workers" (Harvard Business School and Accenture), a personnel-economics appendix on managerial discretion (Hoffman, Kahn and Li), a 27-entry ATS research pack, an embedding-based ATS benchmark (Resume2Vec, Bevara et al.) and a multi-agent retrieval-augmented screening framework (Lo et al.) - then audits the Apexa AI implementation against them and proposes a research-informed roadmap. The central finding: Apexa's "code measures, AI explains" split is supported by the literature, while semantic skill matching, requirement-level evidence and fairness testing are the three gaps most worth closing.

## Executive summary

- The literature supports deterministic scoring plus AI explanation. Hoffman et al. show that discretion by biased or uninformed decision-makers hurts hire quality; Apexa never lets the LLM set the score.
- Sackett et al. re-estimate the validity of selection procedures far lower than earlier summaries (e.g. cognitive ability from .51 to .31) and warn against over-correction. Any claim that a resume score predicts hiring is unsupported; Apexa must keep calling it a readiness indicator.
- Hidden Workers documents that ATS-style negative filters hide qualified candidates: 88% of employers (94% for middle-skills) agree qualified candidates are vetted out for not matching exact criteria. Apexa should prefer affirmative, skills-first signals.
- The ATS research pack's strongest theme is semantic matching (Sentence-BERT style embeddings) over keyword overlap, with fairness auditing as a hard requirement. Apexa currently matches by exact skill names plus a synonym table.
- Resume2Vec (Bevara et al., 2025) benchmarks transformer embeddings against a conventional ATS on human-ranked resumes: the embedding method improved ranking quality by up to 15.85% nDCG and 15.94% RBO, but the conventional ATS still won nDCG in two of five domains (operations management, software testing). Gains are domain-dependent, not guaranteed.
- Lo et al. (2025) build a four-agent LLM screening framework (extractor, evaluator, summarizer, score formatter) with retrieval-augmented generation over role knowledge, and evaluate AI scores against HR professional ratings. It supports knowledge-grounded explanation, not LLM-decided scores.
- Priority gaps: (1) semantic/embedding matching as one optional score component, (2) per-requirement evidence snippets, (3) a name-swap fairness test, (4) parse-quality flags, (5) explicit score labelling.

## 1. Introduction

Career tools commonly return one opaque score. Apexa AI was built on the opposite principle: every point comes from a visible formula over a parsed resume and a role knowledge base, while an LLM handles extraction and prose. The question this research answers: what does the published evidence say about that design, and what should change next?

Scope: the six documents supplied in this session (Sackett et al.; Hidden Workers; the discretion appendix; the 27-entry ATS research pack; Resume2Vec - Bevara et al., 2025; AI Hiring with LLMs - Lo et al., 2025). The 27-entry ATS research pack is a secondary source - its summaries are used, each entry marked as needing verification against the original. The logo identity PDF is a brand asset, not a research source.

## 2. Research objectives

1. Analyse every supplied document honestly (no invented findings).
2. Map research findings to the existing implementation.
3. Separate research-backed recommendations from engineering hypotheses.
4. Propose a prioritised roadmap with measurable success criteria.

## 3. Literature review

### 3.1 Sackett et al. (2021) - validity of selection procedures

The authors revisit meta-analytic validity estimates in personnel selection, focusing on how range-restriction corrections were built. They argue that artifact distributions were often constructed from predictive studies and then applied to concurrent studies where restriction is minimal, producing systematic overcorrection. Corrected, the validity of many procedures falls by .10-.20 (cognitive ability .51 to .31; structured interviews .51 to .42). Key takeaways for Apexa:

- Predictive claims need conservative corrections. A resume score is not a hiring predictor.
- Validity must be paired with subgroup-difference information (they report Black-White d per predictor) - a validity-diversity tradeoff, not validity alone.
- Weights that look scientific can be arbitrary. Apexa's 35/20/15/15/10/5 weights are engineering choices, not empirically estimated validity coefficients, and should be labelled as such.

### 3.2 Hidden Workers: Untapped Talent (HBS/Accenture, 2021)

Survey of 2,275 executives and 8,720 workers (US, UK, Germany). Main findings:

- More than 90% of employers use a recruitment management system to filter or rank candidates.
- 88% of employers agree qualified high-skills candidates are vetted out for not matching exact job-description criteria; 94% for middle-skills.
- Negative filters (degree absence, employment gaps of 6+ months) exclude capable people; hidden workers are a heterogeneous population (caregivers, veterans, immigrants, disabled people, the formerly incarcerated, people without traditional qualifications, long-term unemployed).
- Recommendations: affirmative/skills-based filters, refreshed job descriptions, UX-minded application processes, and measuring talent acquisition by human-asset metrics rather than cost minimisation.

Implication: an analyzer that only reports gaps repeats the negative-filter mindset. Apexa should foreground affirmative evidence (what the candidate demonstrably has), avoid gap penalties (it does), and make requirements explicit.

### 3.2.1 Hidden workers - what Apexa AI already does well

- No penalty for employment gaps: the scorer never penalises timeline gaps.
- Blank preference fields are ignored, never penalised.
- Missing platform data redistributes weight instead of scoring zero.
- Matched skills and keywords are displayed next to missing ones, not only gaps.

### 3.3 Hoffman, Kahn and Li - Discretion in Hiring (online appendix)

The theoretical appendix models a firm choosing between managerial discretion and no discretion. Managers have private information but can be biased (k) or mistaken. Propositions: exception rates rise with bias and with the precision of private information; the quality of hires falls with bias; firms prefer discretion only when information is precise and bias is low.

For Apexa: the LLM is the "manager" with private information. Letting it decide scores would import its bias with no accountability. Keeping the score deterministic and letting the LLM only explain is the no-discretion regime. The appendix also suggests an auditable metric (exception rate) - Apexa's admin analytics could track how often users override AI suggestions.

### 3.4 ATS research pack (27 entries, secondary)

Themes, with pack entry numbers:

- Person-job fit foundations: PJFNN [1], APJFNN [2], PJFCANN [3] - requirement-level matching and interpretability originate here.
- Semantic matching: Sentence-BERT [4], conSultantBERT [5], Resume2Vec [6], ConFit [7], algorithmic-friction simulations [8] - embeddings beat keyword overlap, especially on paraphrase.
- LLM-era screening: multi-agent RAG framework [9], two-stage ranking [10], SBERT+XGBoost+SHAP [11], spaCy+SBERT prototype [12], synthetic data/RAG [13].
- Skill extraction: SkillSpan [14], weak supervision to ESCO [15], survey [16].
- Parsing: systematic review of 44 studies [17] - dataset bias, format imbalance, limited context; resume-parsing background [18].
- Surveys: talent analytics [19], e-recruitment recommenders [20], NLP for HR [21], explainable person-job recommendations [22].
- Fairness: bias in embedding retrieval [23], JobFair [24], disability bias [25], FAIRE [26], the classic name-correspondence study [27].

### 3.5 Resume2Vec - transformer embeddings for resume matching (Bevara et al., 2025)

Bevara, Mannuru, Karedla, Lund, Xiao, Pasem, Dronavalli and Rupeshkumar (University of North Texas) published this open-access study in *Electronics* (MDPI) as a direct benchmark of embeddings against a conventional keyword-based ATS. Read in full (18 pages).

- Objective: replace keyword-matching ATS screening with transformer-based resume/JD embeddings, and measure how well each approach agrees with human rankings.
- Data: 2,500 job descriptions scraped from LinkedIn over five months (August-December 2023) across 10 professional domains; 15,000 anonymized Kaggle resumes (last updated December 2023). Names and gender indicators were removed before analysis.
- Human benchmark (Phase 1): 40 undergraduate/graduate students ranked 10 resumes per domain against two job descriptions in a forced-choice 1-10 ranking; rankings were aggregated with Borda Count and validated with Kendall's W (0.68-0.82 across domains - substantial agreement).
- Models (Phase 2): six transformers as embedding sources - encoders BERT, RoBERTa, DistilBERT; decoders GPT-4.0, Gemini, Llama. Cosine similarity between resume and JD vectors. A downstream classification task selected Llama as the strongest embedder (95.5% accuracy with Random Forest, Gradient Boosting and Logistic Regression).
- Metrics: nDCG (ranking quality against the human ideal) and RBO (rank-biased overlap with the human ordering).
- Results: the embedding method beat the conventional ATS in most domains, with gains up to 15.85% nDCG (Mechanical Engineering 0.82 to 0.95) and 15.94% RBO (Health and Fitness 0.69 to 0.80). The conventional ATS still led nDCG in Operations Management (0.90 vs 0.86) and Software Testing (0.96 vs 0.90), and led RBO in Software Testing (1.00 vs 0.96).
- Main findings: semantic embeddings capture context that keyword filters miss and align better with human preference overall, especially in technical and unstructured domains; keyword matching remains competitive where job descriptions are themselves keyword-heavy.
- Limitations (acknowledged by the authors and by us): evaluators were students, not HR professionals; only 5 of 10 domains and 10 resumes per domain were ranked; ranking metrics are proxies, not hiring outcomes; embedding interpretability is limited; the "conventional ATS" baseline is a single keyword-style system.
- Relevance to Apexa: the strongest direct evidence yet for the proposed semantic similarity component, and it supplies the evaluation protocol (nDCG/RBO against human rankings) Apexa should use before giving that component a non-zero weight. It also warns that semantic matching must be validated per role, not assumed uniformly better.

### 3.6 AI Hiring with LLMs - multi-agent RAG screening (Lo et al., 2025)

Lo, Qiu, Wang, Yu, Chen, Zhang and Lo posted this as arXiv:2504.02870 (v1 April 2025, v2 May 2025); it was accepted at the CVPR 2025 Workshop. *Read at abstract level only* - the PDF could not be fetched in this environment, so only the arXiv abstract and metadata were verified.

- Objective: automate resume screening with an explainable multi-agent LLM framework that produces both scores and human-readable reasoning.
- Framework: four core agents - a resume extractor, an evaluator, a summarizer and a score formatter.
- Knowledge grounding: Retrieval-Augmented Generation (RAG) inside the evaluator incorporates external knowledge such as industry-specific expertise, professional certifications, university rankings and company-specific hiring criteria, adapting assessments to the target context.
- Evaluation: AI-generated scores were compared with ratings provided by HR professionals on a dataset of anonymized online resumes.
- Relevance to Apexa: conceptually the closest match to Apexa's design - structured extraction, knowledge-grounded evaluation and explanation - and it reinforces Apexa's role knowledge base as a legitimate RAG source. It does not overturn the main conclusion of this document: the evaluator is an LLM, and agreement with HR ratings is not evidence of validity for hiring outcomes.
- Limitations: only the abstract was accessible here; dataset sizes, prompts, model choice and the actual agreement results have not been verified. The multi-agent orchestration adds complexity that Apexa does not currently need.


## 4. Comparative research analysis

| Dimension | Sackett et al. | Hidden Workers | Hoffman et al. | ATS pack | Resume2Vec | Lo et al. |
|---|---|---|---|---|---|---|
| Unit of analysis | Selection procedures | Employers and workers | Firm vs manager | Resume-job matching | Resume-JD ranking | LLM screening pipeline |
| Main claim | Prior validity estimates overcorrected | Filters hide qualified people | Discretion helps only with precise, unbiased info | Semantics > keywords; audit fairness | Embeddings beat keyword ATS in most domains, not all | Knowledge-grounded multi-agent screening can score and explain |
| Method | Meta-analysis | Surveys + modelling | Theory | Mixed (survey + primaries) | Human-ranked benchmark (nDCG, RBO) | System design + comparison with HR ratings |
| Limitation | Selection, not resume tools | Self-reported employer data | Stylised model | Secondary summaries | Student raters, no hiring outcomes | Abstract read only; no outcome data |
| Direct use for Apexa | Humility in claims | Affirmative framing, UX | Deterministic scoring rationale | Semantic matching, fairness | Validate semantic component per role with nDCG/RBO | Knowledge-grounded explanation |

Contradictions: Sackett et al. lower validity estimates while the ATS pack and Resume2Vec celebrate semantic matching gains - all are consistent: semantic matching improves *matching accuracy* between text pairs, while Sackett et al. address *prediction of job performance*. Resume2Vec's own per-domain results (keyword ATS winning nDCG in 2 of 5 domains) show the gain is not uniform. Apexa should improve the former and stay humble about the latter.

## 5. Methodology

- Full text of each supplied PDF was read in this session (Sackett et al., Hidden Workers, the discretion appendix, the ATS pack, Resume2Vec). Lo et al. was read from its arXiv abstract page only - its PDF could not be fetched in this environment - and is marked as such wherever it is cited.
- The Apexa AI repository was inspected directly: scoring, matching, parsing, redaction, LLM adapters, pipeline, API routes, database schema and tests.
- Recommendations were classified as research-backed (RB) or engineering hypothesis (EH) and prioritised by user value, effort and risk.

## 6. Existing system architecture (as implemented)

- Frontend: Next.js 16 App Router, Tailwind, shadcn-style primitives, Recharts, framer-motion.
- API: analyses (create/list/get/delete/step), roles, improve, profile (+ import, avatar), templates, jobs, admin (users, templates, settings, analytics), auth callback.
- Analysis domain (pure): extract (PDF/DOCX, OCR hook), redact, parse (LLM + Zod + retry + rule-based fallback), score (skills, projects, experience, keywords, college, platform with weight redistribution), match (preference comparers, must-have exclusion, 0.8/0.2 ranking, top-3 fallback), suggest (capped, grounded-rewrite guard).
- Data: Supabase Postgres with RLS (analyses, profiles, templates, usage, improvement history, activity, settings, llm_cache), private resumes bucket, public avatars bucket.
- AI: Gemini and Ollama behind one LlmProvider adapter; the improver routes through ai-service (open model by default, Gemini fallback).
- Verified facts: 148 automated tests pass; scoring is deterministic (AC-02 tested); the worked example equals 66; RLS isolation is tested live (AC-09); prompt-injection scoring is unchanged (IT-08).

## 7. Research-to-system gap analysis

| Research finding | Current implementation | Identified gap | Proposed improvement | Priority |
|---|---|---|---|---|
| Embeddings beat keyword overlap [6],[8] | Exact skill match + synonym table | Paraphrased skills ("built REST services" vs "API development") can be missed | Add semantic similarity as one optional score component with its own weight | High (RB) |
| Embedding gains are domain-dependent (Resume2Vec) | Semantic component not built | No evidence yet that semantic matching helps Apexa's roles uniformly | Prototype it, evaluate with nDCG/RBO against a human-ranked sample before assigning weight | High (RB) |
| Requirement-level evidence [1],[2] | Lists matched/missing skills | No sentence-level evidence shown per requirement | For each requirement show the resume line that matches (or "not found") | High (RB) |
| Explainability is core [9],[22] | Component breakdown + charts | No confidence or uncertainty statement | Add per-component confidence and "what would raise it" hints | Medium (RB) |
| Knowledge-grounded evaluation (Lo et al.) | Role knowledge base feeds scoring; LLM explains with role context | Explanations do not cite the specific role criterion behind each suggestion | Each explanation names the role requirement it addresses | Medium (RB) |
| Names are bias proxies [23],[27] | PII redacted before LLM calls | No fairness regression test | Name-swap fairness test in the test suite (identical resume, different names, equal score) | High (RB) |
| Parse quality limits everything [17],[18] | Scanned-file detection + OCR hook | Missing-section / parse-quality flag absent | Add a parse-health flag (missing summary/experience/education) | Medium (RB) |
| Affirmative filters (Hidden Workers) | Shows matched + missing | Report leads with missing must-haves | Lead with strengths; frame gaps as "next steps" | Medium (RB) |
| Low validity of predictors (Sackett) | Score labelled profile fit | Weight table could read as validated | Label weights as product choices; keep "not a hiring prediction" everywhere | Quick win (RB) |
| Two-stage ranking [10] | All 10 roles scored deterministically | Fine at 10 roles; cost grows | Pre-filter by cheap score if the role list grows | Future (RB) |
| Skill taxonomy [14],[15],[16] | Synonym JSON + 9 categories | No standard taxonomy | Move aliases toward ESCO/O*NET identifiers | Future (RB) |
| Discretion can hurt (Hoffman) | LLM never sets the score | No exception metric | Track user acceptance/override of AI suggestions in admin analytics | Low (EH) |

Legend: RB = research-backed, EH = engineering hypothesis.

## 8. Proposed improved architecture

```
Resume file
  -> Extract text (pdf/docx, OCR fallback)          [exists]
  -> Redact PII                                      [exists]
  -> Parse to structured JSON (LLM + Zod + fallback)  [exists]
  -> Normalise skills (alias table -> taxonomy)       [improve]
  -> Deterministic measurement
       skills / projects / experience / keywords /
       college / platform                           [exists]
       + semantic similarity (optional component)    [new, RB]
  -> Requirement-level evidence (snippet per skill)   [new, RB]
  -> Explain (LLM only: prose, confidence, hints)     [improve]
  -> Rank top-3 roles with preferences                [exists]
  -> Fairness audit (name-swap, subgroup proxies)     [new, RB]
```

## 9. Algorithm and model recommendations

1. Semantic similarity component (RB): embed the resume and each role's must/good skills with a small sentence-embedding model; cosine similarity feeds an optional component (default weight 0 until validated). Implementation options: local model via Ollama embeddings, or Gemini embeddings. It must stay server-side and be cached per resume hash.
2. Requirement-level evidence (RB): for each role requirement, locate the best-matching resume line by normalised token overlap; show it in the report. Pure function, easily unit-tested.
3. Fairness regression test (RB): score the same fixture resume with names/pronouns swapped; assert identical scores. Deterministic scoring should make this trivially pass - the test protects future changes.
4. Parse-health flag (RB): boolean per expected section; surface in the report as "we could not find X - check the file".
5. Affirmative report framing (RB): reorder blocks - strengths first, then gaps as next steps.
6. Confidence labels (EH): heuristic confidence per component (e.g. low when few projects exist).

Not recommended without validation: LLM-decided scores, recruiter-outcome calibration (no data yet), multi-agent orchestration (complexity without evidence at this scale).

## 10. ATS evaluation framework

Dimensions (all deterministic): structure (standard headings, single column, selectable text), completeness (contact, summary, experience, education, skills), keyword coverage against the role, formatting risk (tables/icons/text or images in the sheet), and readability (sentence length, bullet ratio). Each returns 0-100 plus a short reason. The framework already exists partially in the builder's job-match drawer and should be unified with the report.

## 11. Semantic matching framework

- Input: redacted resume text, role skills (must/good), role keywords.
- Unit: skill phrase, not whole resume, to keep the explainability of exact matches.
- Metric: cosine similarity of embeddings; threshold tau (e.g. 0.75) marks a semantic match, displayed separately from exact matches so users can see the difference.
- Guard: semantic matches never count a requirement as "must-have met" by themselves - they add partial credit at most (conservative, per Sackett).
- Cost: embed once per resume, cache by hash (llm_cache), compare against precomputed role-skill vectors.
- Validation before weight: rank a fixture set of resumes for a role with (a) exact matching only and (b) exact + semantic, then compare both rankings against a small human-ranked sample using nDCG and RBO - the protocol used by Resume2Vec. Only give the component weight if it improves agreement per role, since that study found keyword matching still won in some domains.

## 12. Resume scoring methodology

Keep the deterministic weighted sum. Research-informed adjustments: (a) expose weights and label them as product choices; (b) add the semantic component with zero default weight; (c) never let LLM output change a number; (d) report reliability caveats next to the score; (e) keep college credibility at or below 5%.

## 13. Explainability and fairness

- Explainability: component table (exists), per-requirement evidence (proposed), "what would raise this" hints (proposed), confidence labels (proposed).
- Fairness: PII redaction (exists), name-swap test (proposed), no demographic attributes stored or used, and a disclaimer that the tool is a readiness indicator. Sackett et al. pair validity with subgroup differences; Apexa should present its own limitations honestly rather than claiming bias-free results.

## 14. Evaluation and benchmarking

- Unit: semantic component determinism, evidence matcher (exact/partial/none), fairness swap equality, parse-health flags.
- Integration: full pipeline with mocked LLM; compare keyword-only vs keyword+semantic scores on a fixture set and record agreement with human judgement.
- Ranking quality: nDCG and RBO against human rankings (the Resume2Vec protocol), reported per role/domain - a gain on one role does not imply a gain on all.
- Agreement with expert judgment: if a human-rating study is ever done, compare Apexa's scores with expert ratings the way Lo et al. compare their AI scores with HR professional ratings - while remembering that agreement with raters is not evidence of hiring validity.
- Offline: a 10-20 resume sample scored by (a) keyword baseline and (b) Apexa - report where Apexa recovers a qualified resume the baseline rejects (the pack's suggested experiment [8]).
- Guardrails: no metric without a baseline; no claim about hiring outcomes.

## 15. Implementation roadmap

| Feature | Current limitation | Research justification | Implementation | Files | Dependencies | Expected outcome | Testing | Priority |
|---|---|---|---|---|---|---|---|---|
| Requirement evidence | Only skill chips | [1],[2] | Token-overlap matcher returning a snippet | lib/score/evidence.ts, report | none | Users see why a skill matched | Unit tests (exact/partial/none) | Quick win |
| Fairness test | No test | [23],[27] | Swap names/pronouns fixture, assert equal scores | tests/unit/fairness.test.ts | none | Regression protection | The test itself | Quick win |
| Score labelling | Weight table could overclaim | Sackett | Copy + footnote on weights | report, README | none | Honest UX | Manual review | Quick win |
| Semantic component | Exact match only | [4],[5],[6],[8] | Embedding similarity, weight 0 by default | lib/score/semantic.ts, llm adapter | embedding model | Recovers paraphrased skills | Determinism + threshold tests | High |
| Parse-health flag | Scan detection only | [17],[18] | Section presence booleans | lib/extract, report | none | Better error UX | Fixture tests | Medium |
| Affirmative framing | Gaps listed beside strengths | Hidden Workers | Reorder report blocks | report UI | none | Friendlier, less discouraging | Manual review | Medium |
| ESCO-style taxonomy | Alias JSON | [14],[15],[16] | Map aliases to taxonomy ids | config/synonyms.json | taxonomy data | Interoperable skills | Config tests | Future |
| Outcome calibration | No user outcome data | [3] | Collect feedback, calibrate later | analytics | user data | Empirical tuning | Deferred | Future |

## 16. Expected outcomes

- Better recall of true skill matches (semantic component) with the same explainability.
- Stronger trust: evidence per requirement and explicit limitations.
- Fairness protection enforced by tests rather than promises.
- No regression: every change is additive and behind existing schemas.

## 17. Limitations and future research

- The ATS pack is secondary: its 27 entries are summarised, not opened in full here - verify before submission.
- Sackett et al. concern selection tests, not resume analyzers; their transfer is analogical.
- Hidden Workers is survey-based (executive self-reports).
- Resume2Vec's human benchmark used 40 student raters over 5 domains and 10 resumes per domain, with ranking metrics (nDCG/RBO) rather than hiring outcomes; its "ATS" baseline is one conventional keyword system.
- Lo et al. was read at abstract level only in this session (the arXiv PDF could not be fetched); its dataset, prompts and results are unverified here.
- The semantic component needs a validated threshold on real resumes before getting a non-zero weight.
- Future: recruiter-outcome calibration, ESCO taxonomy, two-stage ranking at scale, bias audits beyond name swaps, embedding-model comparison (encoder vs decoder) on Apexa's own roles.

## 18. References (APA 7th, supplied sources)

Sackett, P. R., Zhang, C., Berry, C. M., & Lievens, F. (2022). Revisiting meta-analytic estimates of validity in personnel selection: Addressing systematic overcorrection for restriction of range. *Journal of Applied Psychology*. https://doi.org/10.1037/apl0000994

Fuller, J., Raman, M., Sage-Gavin, E., & Hines, K. (2021). *Hidden workers: Untapped talent*. Harvard Business School Project on Managing the Future of Work & Accenture.

Hoffman, M., Kahn, L. B., & Li, D. (2022). Discretion in hiring: Online appendix. *The Quarterly Journal of Economics* (supplementary material, qjx042_supp). *Volume and pages not stated in the supplied document.*

*ATS research papers - Apexa AI research pack* (secondary compilation, 2026). Entries [1]-[27] as summarised in the pack; each must be verified against its original (arXiv IDs and DOIs are listed in the pack).

Bevara, R. V. K., Mannuru, N. R., Karedla, S. P., Lund, B., Xiao, T., Pasem, H., Dronavalli, S. C., & Rupeshkumar, S. (2025). Resume2Vec: Transforming applicant tracking systems with intelligent resume embeddings for precise candidate matching. *Electronics, 14*(4), 794. https://doi.org/10.3390/electronics14040794

Lo, F. P.-W., Qiu, J., Wang, Z., Yu, H., Chen, Y., Zhang, G., & Lo, B. (2025). *AI hiring with LLMs: A context-aware and explainable multi-agent framework for resume screening* (arXiv:2504.02870). arXiv. https://doi.org/10.48550/arXiv.2504.02870

## 19. Unreadable or unavailable documents

- None of the supplied PDFs were unreadable except as noted below.
- Lo et al. (arXiv:2504.02870): the PDF could not be fetched in this session; only the arXiv abstract page was read. Its full-text claims are therefore marked as unverified in this document.
- Not supplied: full texts of the 27 papers behind the ATS pack (only the pack's summaries were read) - they are listed as secondary citations.
- The supplied logo identity PDF is a brand asset, not a research source; it informed the design system only.
- Resume2Vec (Electronics 14(4), 794) was supplied as a PDF and read in full (18 pages).

# 11 Role Knowledge Base

Stored in `src/config/roles.json`. Values for salary, hours and workload are **typical** and labelled so in the UI. Replace the starter values with data from real postings before the demo.

## Schema
```ts
Role = {
  id: string, title: string,
  must_skills: string[], good_skills: string[], keywords: string[],
  languages: string[],                       // for GitHub language match
  salary_lpa: [number, number],
  work_mode: ('onsite'|'hybrid'|'remote')[],
  typical_hours: 'fixed'|'flexible'|'shift',
  workload: 'relaxed'|'balanced'|'intense',
  fullMarksMonths?: number,
  weights?: Partial<Record<'skills'|'projects'|'experience'|'platform'|'keywords'|'college', number>>
}
```

## Starter roles (8 to 10; values are placeholders to verify)
| id | title | must skills | good skills |
|---|---|---|---|
| frontend-dev | Frontend Developer | HTML, CSS, JavaScript, React, Git | TypeScript, Next.js, Tailwind, Testing |
| backend-dev | Backend Developer | Java or Node.js, SQL, REST, Git | Spring Boot, Docker, Redis, Kafka |
| fullstack-dev | Full-Stack Developer | JavaScript, React, Node.js, SQL, REST | TypeScript, Docker, CI/CD |
| android-dev | Android Developer | Kotlin, Android SDK, Jetpack Compose, Git | Room, Retrofit, MVVM, Coroutines |
| flutter-dev | Flutter Developer | Dart, Flutter, REST, Git | State management, Firebase |
| data-analyst | Data Analyst | SQL, Excel, Python, Statistics | Power BI, Tableau, Pandas |
| ml-engineer | ML Engineer | Python, Machine Learning, NumPy, Pandas | PyTorch, TensorFlow, MLOps |
| devops-engineer | DevOps Engineer | Linux, Docker, CI/CD, Git | Kubernetes, Terraform, AWS |
| ui-ux-designer | UI/UX Designer | Figma, Wireframing, User Research | Prototyping, Design Systems |
| qa-engineer | QA / Test Engineer | Testing, Selenium or Playwright, SQL | API testing, CI/CD |

## Synonyms (`synonyms.json`)
```json
{ "JavaScript": ["js", "java script", "ecmascript"], "React": ["reactjs", "react.js"], "Node.js": ["node", "nodejs"],
  "Kotlin": ["kt"], "Machine Learning": ["ml"], "PostgreSQL": ["postgres", "psql"] }
```

## Maintenance rules
- One person owns the file; changes go through PR.
- Every role must have at least 3 must skills and 5 keywords.
- Weights in a role override defaults and must sum to 1 (validated at startup).

## Verifying values with market data
Salary, hours and workload are **typical** values until verified. To replace them with real data:
1. Create a free app at https://developer.adzuna.com (official job API, no scraping).
2. Export `ADZUNA_APP_ID` and `ADZUNA_APP_KEY` (optionally `ADZUNA_COUNTRY`, default `in`).
3. Run `node scripts/verify-role-data.mjs` to preview median salary ranges from live postings.
4. Run it with `--write` to update `salary_lpa` and record provenance (`market_data: { source, verified_at, sample_size }`).

The UI keeps labelling role values as typical until `market_data` is present.

# 03 Data Model

## Tables (Supabase Postgres)
```sql
create table analyses (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  resume_path text,
  resume_hash text,
  target_role_id text not null,
  preferences jsonb,
  parsed_resume jsonb,
  platform_data jsonb,
  scores jsonb,
  top_roles jsonb,
  suggestions jsonb,
  status text not null default 'queued',
  error_message text,
  created_at timestamptz default now()
);
alter table analyses enable row level security;
create policy "own rows" on analyses
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
-- History lists and the hourly rate-limit count both filter by user.
create index if not exists analyses_user_created_idx on analyses (user_id, created_at desc);
```
Storage bucket `resumes` is private; path `{user_id}/{analysis_id}.{ext}`; policy restricts to the owner.

## Parsed resume (Zod schema summary)
```ts
ParsedResume = {
  college?: string, cgpa?: number|null,
  skills: { name: string, category: 'frontend'|'backend'|'mobile'|'data'|'ai'|'devops'|'design'|'tools'|'other' }[],
  experience: { title: string, company?: string, months: number, bullets: string[] }[],
  projects: { name: string, tech: string[], bullets: string[], has_metrics: boolean, link?: string }[],
  education: { degree: string, year?: number }[],
  certifications: string[],
  links: { github?: string, linkedin?: string, figma?: string, other?: string[] }
}
```
Name, email and phone are never stored in `parsed_resume` sent to the LLM; keep them out entirely unless the user needs them in the UI.

Pipeline markers stored alongside the JSON: `parsed_resume.fallbackUsed: boolean` (rule-based parser was used) and `suggestions: { unavailable: true }` when the LLM could not produce advice.

## Preferences
```ts
Preferences = {
  salary?: { min: number, unit: 'LPA', must: boolean },
  locations?: { cities: string[], remoteOk: boolean, must: boolean },
  hours?: { type: 'fixed'|'flexible'|'shift', must: boolean },
  workload?: { level: 'relaxed'|'balanced'|'intense', must: boolean }
}
```

## Scores
```ts
Scores = {
  profileFit: number,            // 0-100 for the target role
  components: { skills, projects, experience, platform, keywords, college }, // each 0-100
  weightsUsed: Record<string, number>,
  matchedSkills: string[], missingMustSkills: string[], missingGoodSkills: string[],
  matchedKeywords: string[], missingKeywords: string[]
}
```

## Top roles
```ts
TopRole = {
  roleId: string, title: string, profileFit: number, preferenceFit: number|null,
  rankingScore: number, excluded: boolean,
  preferenceChecks: { factor: 'salary'|'location'|'hours'|'workload', result: 'meets'|'close'|'fails', must: boolean }[]
}
```

## Suggestions
```ts
Suggestions = {
  missing_keywords: string[],
  quick_wins: string[],
  bullet_rewrites: { original: string, improved: string }[],
  sections_to_add: string[],
  skill_gaps_to_learn: { skill: string, why: string }[]
}
```
Caps: 5 quick wins, 5 rewrites, 5 gaps.

## Platform data
```ts
PlatformData = {
  github?: { username, repos: number, languages: Record<string, number>, stars: number,
             recentCommits90d: number, relevantRepos: number, readmeRatio: number, error?: string },
  linkedinText?: boolean
}
```

-- Apexa AI platform tables: profiles/roles, templates, AI usage, improvement
-- history and activity. Run this in the Supabase SQL Editor (it is idempotent).

-- ---------------------------------------------------------------- profiles
create table if not exists profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  role text not null default 'user' check (role in ('user', 'admin')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table profiles enable row level security;

drop policy if exists "own profile" on profiles;
create policy "own profile" on profiles
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- ------------------------------------------------------- resume templates
create table if not exists resume_templates (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  description text not null default '',
  category text not null default 'professional',
  preview_image text,
  template_data jsonb not null default '{}'::jsonb,
  is_published boolean not null default false,
  version integer not null default 1,
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table resume_templates enable row level security;

drop policy if exists "published resume templates are readable" on resume_templates;
create policy "published resume templates are readable" on resume_templates
  for select using (is_published or exists (
    select 1 from profiles p where p.user_id = auth.uid() and p.role = 'admin'
  ));

drop policy if exists "admins manage resume templates" on resume_templates;
create policy "admins manage resume templates" on resume_templates
  for all using (exists (
    select 1 from profiles p where p.user_id = auth.uid() and p.role = 'admin'
  )) with check (exists (
    select 1 from profiles p where p.user_id = auth.uid() and p.role = 'admin'
  ));

-- ---------------------------------------------------- cover page templates
create table if not exists cover_page_templates (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  description text not null default '',
  category text not null default 'professional',
  preview_image text,
  template_data jsonb not null default '{}'::jsonb,
  is_published boolean not null default false,
  version integer not null default 1,
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table cover_page_templates enable row level security;

drop policy if exists "published cover templates are readable" on cover_page_templates;
create policy "published cover templates are readable" on cover_page_templates
  for select using (is_published or exists (
    select 1 from profiles p where p.user_id = auth.uid() and p.role = 'admin'
  ));

drop policy if exists "admins manage cover templates" on cover_page_templates;
create policy "admins manage cover templates" on cover_page_templates
  for all using (exists (
    select 1 from profiles p where p.user_id = auth.uid() and p.role = 'admin'
  )) with check (exists (
    select 1 from profiles p where p.user_id = auth.uid() and p.role = 'admin'
  ));

-- ---------------------------------------------------------- ai usage stats
create table if not exists ai_usage_stats (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  analysis_id uuid references analyses(id) on delete set null,
  feature text not null default 'resume_improve',
  model_used text not null,
  tokens_used integer not null default 0,
  cost_usd numeric(10, 6) not null default 0,
  created_at timestamptz not null default now()
);

alter table ai_usage_stats enable row level security;

drop policy if exists "own ai usage" on ai_usage_stats;
create policy "own ai usage" on ai_usage_stats
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- ------------------------------------------------ resume improvement history
create table if not exists resume_improvement_history (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  analysis_id uuid references analyses(id) on delete set null,
  original_text text not null default '',
  improved_text text not null default '',
  improvement_type text not null default 'full_resume',
  created_at timestamptz not null default now()
);

alter table resume_improvement_history enable row level security;

drop policy if exists "own improvement history" on resume_improvement_history;
create policy "own improvement history" on resume_improvement_history
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- ------------------------------------------------------ application activity
create table if not exists application_activity (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade,
  action text not null,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

alter table application_activity enable row level security;

drop policy if exists "own activity" on application_activity;
create policy "own activity" on application_activity
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- ------------------------------------------------------------ app settings
create table if not exists app_settings (
  key text primary key,
  value jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

alter table app_settings enable row level security;

drop policy if exists "admins manage settings" on app_settings;
create policy "admins manage settings" on app_settings
  for all using (exists (
    select 1 from profiles p where p.user_id = auth.uid() and p.role = 'admin'
  )) with check (exists (
    select 1 from profiles p where p.user_id = auth.uid() and p.role = 'admin'
  ));

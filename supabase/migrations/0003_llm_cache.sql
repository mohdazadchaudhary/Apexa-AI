-- Durable LLM result cache, shared across serverless instances.
-- Rows are per user (RLS owner-only); the server never caches across users
-- because cached values can contain resume-derived text.

create table if not exists llm_cache (
  id bigserial primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  key text not null,
  value jsonb not null,
  created_at timestamptz not null default now(),
  expires_at timestamptz not null,
  unique (user_id, key)
);

alter table llm_cache enable row level security;

drop policy if exists "own llm cache" on llm_cache;
create policy "own llm cache" on llm_cache
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create index if not exists llm_cache_expires_at_idx on llm_cache (expires_at);

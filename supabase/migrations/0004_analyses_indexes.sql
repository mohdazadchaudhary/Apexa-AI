-- Query-path indexes for the analyses table.
--  * History / profile lists: filter by user, order by newest first.
--  * Hourly rate limit: count rows for a user since a timestamp.
-- Safe to re-run.
create index if not exists analyses_user_created_idx
  on analyses (user_id, created_at desc);

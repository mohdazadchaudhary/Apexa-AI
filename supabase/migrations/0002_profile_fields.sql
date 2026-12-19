-- Profile fields (photo, contacts, socials) and the avatar storage bucket.
-- Idempotent: safe to re-run in the Supabase SQL Editor.

alter table profiles
  add column if not exists avatar_url text,
  add column if not exists phone text,
  add column if not exists location text,
  add column if not exists headline text,
  add column if not exists linkedin_url text,
  add column if not exists github_url text,
  add column if not exists stackoverflow_url text,
  add column if not exists instagram_url text,
  add column if not exists x_url text,
  add column if not exists website_url text;

-- Public avatar bucket (images are shown on the profile page).
insert into storage.buckets (id, name, public)
values ('avatars', 'avatars', true)
on conflict (id) do nothing;

drop policy if exists "avatar owner write" on storage.objects;
create policy "avatar owner write" on storage.objects
  for all to authenticated
  using (bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text)
  with check (bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text);

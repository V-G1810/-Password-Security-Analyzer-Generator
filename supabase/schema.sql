-- Phase 3: Users and Security_Preferences tables
-- Run this in the Supabase SQL Editor for your project.
-- Passwords are never stored in these tables.

create table if not exists public.users (
  id uuid primary key references auth.users(id) on delete cascade,
  email text,
  created_at timestamptz not null default now()
);

create table if not exists public.security_preferences (
  user_id uuid primary key references public.users(id) on delete cascade,
  length integer not null default 16 check (length between 8 and 64),
  include_lowercase boolean not null default true,
  include_uppercase boolean not null default true,
  include_numbers boolean not null default true,
  include_symbols boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.users enable row level security;
alter table public.security_preferences enable row level security;

drop policy if exists "Users can view own profile" on public.users;
create policy "Users can view own profile"
  on public.users for select
  using (auth.uid() = id);

drop policy if exists "Users can update own profile" on public.users;
create policy "Users can update own profile"
  on public.users for update
  using (auth.uid() = id)
  with check (auth.uid() = id);

drop policy if exists "Users can view own preferences" on public.security_preferences;
create policy "Users can view own preferences"
  on public.security_preferences for select
  using (auth.uid() = user_id);

drop policy if exists "Users can insert own preferences" on public.security_preferences;
create policy "Users can insert own preferences"
  on public.security_preferences for insert
  with check (auth.uid() = user_id);

drop policy if exists "Users can update own preferences" on public.security_preferences;
create policy "Users can update own preferences"
  on public.security_preferences for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "Users can delete own preferences" on public.security_preferences;
create policy "Users can delete own preferences"
  on public.security_preferences for delete
  using (auth.uid() = user_id);

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.users (id, email)
  values (new.id, new.email)
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists set_security_preferences_updated_at on public.security_preferences;
create trigger set_security_preferences_updated_at
  before update on public.security_preferences
  for each row execute function public.set_updated_at();

-- Backfill profile rows for users that already exist.
insert into public.users (id, email)
select id, email from auth.users
on conflict (id) do nothing;

-- Only authenticated users can access these tables; RLS still limits rows.
revoke all on public.users from anon;
revoke all on public.security_preferences from anon;
grant usage on schema public to authenticated;
grant select, update on public.users to authenticated;
grant select, insert, update, delete on public.security_preferences to authenticated;

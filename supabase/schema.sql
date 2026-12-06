-- Finora app state table
-- Run this once in your Supabase project's SQL Editor:
-- https://supabase.com/dashboard/project/zesyvwsgwmkvjivadfwt/sql/new

create table if not exists public.app_state (
  user_id uuid primary key references auth.users (id) on delete cascade,
  state jsonb not null,
  updated_at timestamptz not null default now()
);

alter table public.app_state enable row level security;

-- Users can only read/write their own state
drop policy if exists "own state all" on public.app_state;
create policy "own state all" on public.app_state
  for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

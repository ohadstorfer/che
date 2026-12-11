-- Time she spends studying, for the profile's minutes-per-day chart.
--
-- Rounds and Hablar calls already carry their own times, but Words rounds,
-- culture classes and stories wrote nothing with a clock on it. The app now
-- times every study screen while it is in front (paused in the background)
-- and writes one row per stretch: when she leaves the screen or the app goes
-- to the background. Each row is capped, so a phone left on a screen all night
-- counts as an hour, not as eight.

create table if not exists public.study_time (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  local_date date not null,
  -- course | pancho | words | culture
  area text not null check (area in ('course', 'pancho', 'words', 'culture')),
  seconds integer not null check (seconds between 1 and 3600),
  created_at timestamptz not null default now()
);

create index if not exists study_time_user_date on public.study_time (user_id, local_date);

alter table public.study_time enable row level security;

drop policy if exists "study_time: owner read" on public.study_time;
create policy "study_time: owner read" on public.study_time
  for select using (user_id = (select auth.uid()));

drop policy if exists "study_time: owner insert" on public.study_time;
create policy "study_time: owner insert" on public.study_time
  for insert with check (user_id = (select auth.uid()));

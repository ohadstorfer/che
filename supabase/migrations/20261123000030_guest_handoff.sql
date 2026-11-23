-- A guest who saves with Google/Apple but lands in a brand-new account
-- (linking refused, e.g. manual linking switched off on the project) used to
-- leave her onboarding streak behind on the guest (2026-11-23, f2e53fe6 →
-- f92eb157). The guest asks for a one-time handoff token while she is still
-- signed in as the guest; the new account redeems it right after sign-in and
-- gets the guest's streak — only when it has no streak of its own.
--
-- The token is the proof: only the guest's own session can mint it, it lives
-- 30 minutes, and it is spent on first use.

create table if not exists public.guest_handoffs (
  token uuid primary key default gen_random_uuid(),
  guest_id uuid not null references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);
alter table public.guest_handoffs enable row level security;
-- No policies: reached only through the two functions below.

create or replace function public.guest_handoff()
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  uid uuid := auth.uid();
  t uuid;
begin
  if uid is null or not exists (select 1 from auth.users u where u.id = uid and u.is_anonymous) then
    return null;
  end if;
  delete from public.guest_handoffs where guest_id = uid or created_at < now() - interval '1 day';
  insert into public.guest_handoffs (guest_id) values (uid) returning token into t;
  return t;
end;
$$;

create or replace function public.claim_guest_handoff(p_token uuid)
returns boolean
language plpgsql
security definer
set search_path = public
as $$
declare
  uid uuid := auth.uid();
  guest uuid;
begin
  if uid is null or exists (select 1 from auth.users u where u.id = uid and u.is_anonymous) then
    return false;
  end if;
  delete from public.guest_handoffs
  where token = p_token and created_at > now() - interval '30 minutes'
  returning guest_id into guest;
  if guest is null or guest = uid then
    return false;
  end if;
  -- An account with a streak of its own keeps it.
  insert into public.streaks (user_id, current_streak, longest_streak, last_practice_date, recoverable_streak)
  select uid, s.current_streak, s.longest_streak, s.last_practice_date, s.recoverable_streak
  from public.streaks s where s.user_id = guest
  on conflict (user_id) do nothing;
  return true;
end;
$$;

revoke all on function public.guest_handoff() from public;
revoke all on function public.claim_guest_handoff(uuid) from public;
grant execute on function public.guest_handoff() to authenticated;
grant execute on function public.claim_guest_handoff(uuid) to authenticated;

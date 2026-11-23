-- ---------------------------------------------------------------------------
-- Feedback from day 2 (docs/feedback-bubble-day2.md).
--
-- Every account gets the feedback chat from its second calendar day on (in
-- its own time zone), as long as the switch isn't 'off'. The bubble shows it
-- to them on the tabs; they can hide the bubble, and the chat stays in
-- Account ("Talk to the team").
--
-- Kept apart from feedback_open() on purpose: apps without the new code read
-- `open` from feedback_access() and float the bubble on every screen with no
-- way to hide it. So `open` keeps meaning "tester / everyone", and the new
-- app reads `chat` and `bubble` instead.
-- ---------------------------------------------------------------------------

create table if not exists public.feedback_prefs (
  user_id          uuid primary key references auth.users on delete cascade,
  -- When they hid the bubble; null while it shows.
  bubble_hidden_at timestamptz,
  -- When the bubble first appeared to them (its little label shows once).
  bubble_seen_at   timestamptz,
  updated_at       timestamptz not null default now()
);

alter table public.feedback_prefs enable row level security;

create policy "feedback prefs: own or staff read" on public.feedback_prefs for select to authenticated
  using (user_id = auth.uid() or public.is_staff());
-- No write policies: only the functions below write it.

------------------------------------------------------------
-- Whether the account is past its first calendar day, in its own time zone.
create or replace function public.feedback_day2(uid uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select coalesce((
    select (now() at time zone tz)::date > (u.created_at at time zone tz)::date
    from auth.users u
    left join public.profiles p on p.user_id = u.id
    cross join lateral (select coalesce(nullif(p.timezone, ''), 'UTC') as tz) z
    where u.id = uid
  ), false);
$$;

-- Whether this account may use the chat: a tester (or everyone), or day 2+.
create or replace function public.feedback_chat_open(uid uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select public.feedback_open(uid)
    or (uid is not null
        and (select mode from public.feedback_settings) <> 'off'
        and public.feedback_day2(uid));
$$;

revoke execute on function public.feedback_day2(uuid) from public, anon;
revoke execute on function public.feedback_chat_open(uuid) from public, anon;
grant execute on function public.feedback_day2(uuid) to authenticated;
grant execute on function public.feedback_chat_open(uuid) to authenticated;

-- Writing and uploading follow the chat, not the old bubble switch.
drop policy if exists "feedback: tester writes her own" on public.feedback_messages;
create policy "feedback: tester writes her own" on public.feedback_messages for insert to authenticated
  with check (
    user_id = auth.uid() and author_id = auth.uid() and not from_staff and public.feedback_chat_open(auth.uid())
  );

create or replace function public.feedback_upload_ok()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select public.feedback_chat_open(auth.uid())
    and (select count(*) from storage.objects o
         where o.bucket_id = 'feedback'
           and (storage.foldername(o.name))[1] = auth.uid()::text
           and o.created_at > now() - interval '1 hour') < 30;
$$;

------------------------------------------------------------
-- The bubble's question, now with the day-2 answers:
--   open    tester / everyone (what old apps read; unchanged)
--   chat    may use the chat at all (bubble or Account)
--   bubble  the bubble floats for them (chat, and not hidden)
--   tester  floats on every screen, not only the tabs
--   first   it has never appeared to them (show the label once)
--   unread  team replies not read yet
create or replace function public.feedback_access()
returns jsonb
language sql
stable
security definer
set search_path = public
as $$
  with a as (
    select
      public.feedback_open(auth.uid()) as open,
      public.feedback_chat_open(auth.uid()) as chat,
      (select f from public.feedback_prefs f where f.user_id = auth.uid()) as prefs
  )
  select jsonb_build_object(
    'open', a.open,
    'chat', a.chat,
    'bubble', a.chat and (a.prefs).bubble_hidden_at is null,
    'tester', a.open,
    'first', a.chat and (a.prefs).bubble_seen_at is null,
    'unread', (
      select count(*) from public.feedback_messages m
      left join public.feedback_threads t on t.user_id = m.user_id
      where m.user_id = auth.uid() and m.from_staff
        and (t.user_read_at is null or m.created_at > t.user_read_at)
    )
  )
  from a;
$$;

-- Hide the bubble, or bring it back (from Account).
create or replace function public.feedback_set_bubble(p_hidden boolean)
returns void
language sql
security definer
set search_path = public
as $$
  insert into public.feedback_prefs (user_id, bubble_hidden_at, bubble_seen_at)
  values (auth.uid(), case when p_hidden then now() end, now())
  on conflict (user_id) do update
    set bubble_hidden_at = case when p_hidden then coalesce(feedback_prefs.bubble_hidden_at, now()) end,
        updated_at = now();
$$;

-- The bubble appeared to them for the first time.
create or replace function public.feedback_bubble_seen()
returns void
language sql
security definer
set search_path = public
as $$
  insert into public.feedback_prefs (user_id, bubble_seen_at) values (auth.uid(), now())
  on conflict (user_id) do update
    set bubble_seen_at = coalesce(feedback_prefs.bubble_seen_at, now()), updated_at = now();
$$;

revoke all on function public.feedback_set_bubble(boolean) from public, anon;
revoke all on function public.feedback_bubble_seen() from public, anon;
grant execute on function public.feedback_set_bubble(boolean) to authenticated;
grant execute on function public.feedback_bubble_seen() to authenticated;

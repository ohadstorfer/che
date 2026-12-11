-- Hand-picked posts that need our own publisher at their time (2026-12-08): Instagram has no scheduling in its API,
-- so social-queue {"schedule"} stores them here and {"publishHand": true} (cron che-social-hand, every 10 min) posts them.
create table if not exists public.social_hand (
  id bigint generated always as identity primary key,
  channel text not null,
  due_at timestamptz not null,
  caption text not null,
  media text[] not null,
  cover integer,
  label text,
  posted_at timestamptz,
  result text,
  attempts integer not null default 0,
  created_at timestamptz not null default now()
);
create index if not exists social_hand_due on public.social_hand (channel, due_at) where posted_at is null;
alter table public.social_hand enable row level security; -- service role only

select cron.schedule('che-social-hand', '*/10 * * * *', $$
  select net.http_post(
    url     := (select decrypted_secret::text from vault.decrypted_secrets where name = 'functions_url') || '/social-queue',
    headers := jsonb_build_object(
      'Content-Type', 'application/json',
      'Authorization', 'Bearer ' || (select decrypted_secret::text from vault.decrypted_secrets where name = 'cron_secret')
    ),
    body    := '{"publishHand": true}'::jsonb,
    timeout_milliseconds := 290000
  );
$$);

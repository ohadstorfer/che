-- Three beats between "Getting your offer ready…" and the paywall (2026-11-23):
-- 'feel' (Understand them / Sound like them / Feel at home), 'proof' (reviews) and 'gift'
-- (Pancho's free trial). Tracked like the other steps, so drop-off on each shows.
alter table public.onboarding_steps drop constraint if exists onboarding_steps_step_check;
alter table public.onboarding_steps add constraint onboarding_steps_step_check check (step in (
  'welcome', 'name', 'level', 'why', 'try', 'struggle', 'achieve', 'goal',
  'notify', 'code', 'building', 'pledge', 'account', 'ready',
  'intro', 'class', 'streak', 'offer', 'feel', 'proof', 'gift'));

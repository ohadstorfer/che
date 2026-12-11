-- ---------------------------------------------------------------------------
-- Words she skipped, apart from the ones she has practiced.
--
-- apply_placement gives every word of the units a placement or jump test
-- skips a state, so review brings them back. Counted with the rest, a learner
-- who jumps two sections "has learned" two thousand words she has never seen
-- (tester feedback, 2026-12). This names them so Account and My words can
-- show them apart: a word of a skipped unit with no review on record. The
-- first review of any kind takes it off the list.
-- ---------------------------------------------------------------------------

create or replace function public.my_skipped_forms()
returns uuid[]
language sql
stable
security invoker
set search_path = public
as $$
  -- One array, not a set of rows: the API caps a set at 1,000 rows, and a
  -- section or two skipped is more than that.
  select coalesce(array_agg(fs.form_id), '{}')
  from public.form_states fs
  join public.forms f on f.id = fs.form_id
  join public.units u on u.id = f.unit_id
  join public.profiles p on p.user_id = fs.user_id
  where fs.user_id = auth.uid()
    and u.course_order <= p.placed_through
    and not exists (
      select 1 from public.review_logs r
      where r.user_id = fs.user_id and r.form_id = fs.form_id
    );
$$;

revoke all on function public.my_skipped_forms() from public;
revoke execute on function public.my_skipped_forms() from anon;
grant execute on function public.my_skipped_forms() to authenticated;

-- Tester (2026-12-06): a Unit check asked "What does it mean? curso" with the
-- options "I take / you take / to take / to buy". Screens print a gloss with
-- its brackets off (answers.ts shownMeaning), so "I take (a class)" read as
-- "I take", which is not what `curso` means. Here the bracket is the meaning,
-- so it goes into the gloss itself.
update public.lemmas
set gloss_en = 'to take a class'
where id = '1fdde7ca-4c6c-5c97-8d79-0cf785a2770c'
  and gloss_en = 'to take (a class)';

update public.forms
set gloss_en = 'I take a class'
where id = '49743be4-a80e-5c4e-a84c-31437746ad43'
  and gloss_en = 'I take (a class)';

update public.forms
set gloss_en = 'you take a class'
where id = '175e4883-286d-55d4-b6c2-18a9225566b1'
  and gloss_en = 'you take (a class)';

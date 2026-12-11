-- Tester (2026-12-02): `cuenta` in a restaurant Words round read "account".
-- The gloss's articles ("the check, the bill") kept the sentences' "check" and
-- "bill" from counting as its meanings (meanings.ts standsAlone), so "account"
-- was the only sentence meaning left and every screen printed it.
update public.lemmas
set gloss_en = 'check, bill; account'
where id = 'df717da2-a5a1-53fc-b054-455ff49ca67c'
  and gloss_en = 'the check, the bill; account';

-- Same trap: "the cops" kept the sentences' "cops" out, so `cana` showed "jail".
update public.lemmas
set gloss_en = 'cops; jail'
where id = '8869ce7f-c5c6-54b2-bfda-56ecacf03ce9'
  and gloss_en = 'the cops; jail';

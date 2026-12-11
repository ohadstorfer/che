-- "cumplir" without "años": "¿Cuándo cumplís?" is how Argentines usually ask,
-- and the app refused it. A learner built "¿Cumplís en verano o en invierno?"
-- and was marked wrong. The variant rule (course-rules/accept.ts,
-- droppableYears) now makes these for new sentences; this adds them to the
-- three published ones that already use "cumplir años".
--
-- Appended, never overwritten: a row whose text changed since, or that already
-- holds one of these answers, is left alone.

update public.sentences set es_alt = es_alt || array['¿Cuándo cumplís?']::text[]
where id = 'd94b3b2e-0cf9-5a3c-ba9f-0df3c9532a2e' and es = '¿Cuándo cumplís años?' and en = 'When is your birthday?'
  and not (es_alt && array['¿Cuándo cumplís?']::text[]);

update public.sentences set es_alt = es_alt || array['¿Cumplís en verano o en invierno?', '¿Vos cumplís en verano o en invierno?', '¿Cumplís en invierno o en verano?']::text[]
where id = 'ce117093-091b-564c-a3d3-9a8429627861' and es = '¿Cumplís años en verano o en invierno?' and en = 'Is your birthday in summer or in winter?'
  and not (es_alt && array['¿Cumplís en verano o en invierno?', '¿Vos cumplís en verano o en invierno?', '¿Cumplís en invierno o en verano?']::text[]);

update public.sentences set es_alt = es_alt || array['Cumplís el domingo, ¿vas a hacer una fiesta?', 'Vos cumplís el domingo, ¿vas a hacer una fiesta?']::text[]
where id = 'd079b3ac-dda0-5b33-9ee6-4bf75d9a44ed' and es = 'Cumplís años el domingo, ¿vas a hacer una fiesta?' and en = 'Your birthday is on Sunday, are you going to have a party?'
  and not (es_alt && array['Cumplís el domingo, ¿vas a hacer una fiesta?', 'Vos cumplís el domingo, ¿vas a hacer una fiesta?']::text[]);

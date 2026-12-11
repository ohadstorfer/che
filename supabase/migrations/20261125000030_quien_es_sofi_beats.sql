-- "¿Quién es Sofi?" A2 (2026-11-25): step 1 asked the learner to guess
-- "¿Y yo, amigo o vecino?" and step 2 then stated "Yo soy vecino de Sofi",
-- contradicting a learner who said "amigo". Step 3 "Cami también es vecina"
-- read wrong after a learner who said no. New plan, only the scene's own words.

update public.unit_scenarios
set scenario = scenario || jsonb_build_object('beats', '[
  {"es":"Yo soy vecino de Sofi. ¿Y vos?","en":"I''m Sofi''s neighbour. And you?","answers":["Soy amigo.","Soy amiga.","Soy vecino.","Soy vecina."]},
  {"es":"¿Y cómo te llamás?","en":"And what''s your name?","answers":["Me llamo…","Soy…"]},
  {"es":"¿Y Nico? ¿Amigo o conocido de Sofi?","en":"And Nico? A friend of Sofi''s or someone she knows?","answers":["Amigo.","Conocido.","No sé."]}
]'::jsonb)
where level = 'A2'
  and unit_id::text = 'd5d88ab0-8bb3-5ef0-9e7c-8c83d78b32ae'
  and scenario->'beats'->0->>'es' = '¡Ah, joya! ¿Y yo, amigo o vecino?';

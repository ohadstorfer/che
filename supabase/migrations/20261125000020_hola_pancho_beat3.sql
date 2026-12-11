-- "Hola, Pancho" A2: step 3 "Che, ¿todo bien?" re-asked the opener's
-- "¿Cómo andás?" (found in simulated calls 2026-11-25). Replaced with a new step.

update public.unit_scenarios
set scenario = jsonb_set(scenario, '{beats,2}', '{"es":"¿Y un agua o un jugo?","en":"And a water or a juice?","answers":["Un agua, por favor.","Un jugo, por favor.","No, gracias."]}'::jsonb)
where level = 'A2'
  and unit_id::text = 'cc27542c-c983-52aa-88c4-8fe075eb0a0f'
  and scenario->'beats'->2->>'es' = 'Che, ¿todo bien?';

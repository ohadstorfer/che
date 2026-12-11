-- A2 first-steps unit scenes without a plan (2026-11-25): Pancho ran out of
-- things to ask and improvised. In "¿Sos Sofi?" he kept asking the learner if
-- she was someone else ("¿Sos Ana?") after she had said who she was.
-- Beats use only each scene's own word list. Only rows still without beats.

update public.unit_scenarios set scenario = scenario || jsonb_build_object('beats', case unit_id::text
  when 'e551cc4a-51f8-5bc3-b622-f282574765c7' then '[{"es":"¡Hola! Yo soy Pancho. ¿Cómo andás?","en":"Hi! I''m Pancho. How are you?","answers":["Bien, gracias.","Todo bien.","Mal."]},{"es":"Bueno. ¿Un café o un té?","en":"OK. A coffee or a tea?","answers":["Un café, por favor.","Un té, por favor.","No, gracias."]},{"es":"Dale. ¿Y una medialuna?","en":"Sure. And a croissant?","answers":["Sí, por favor.","No, gracias."]}]'::jsonb
  when 'cc27542c-c983-52aa-88c4-8fe075eb0a0f' then '[{"es":"Todo bien. ¿Un café o un mate?","en":"All good. A coffee or a mate?","answers":["Un café, por favor.","Un mate, por favor.","No, gracias."]},{"es":"Bien. ¿Una medialuna o una tostada?","en":"Good. A croissant or a toast?","answers":["Una medialuna, por favor.","Una tostada, por favor.","No, gracias."]},{"es":"Che, ¿todo bien?","en":"Hey, all good?","answers":["Todo bien.","Bien, gracias."]}]'::jsonb
  when 'c21af30e-a032-559c-88d9-f21ba6218c44' then '[{"es":"¿Y una gaseosa o un jugo?","en":"And a soda or a juice?","answers":["Una gaseosa, por favor.","Un jugo, por favor.","No, gracias."]},{"es":"¿Un helado o una torta?","en":"An ice cream or a cake?","answers":["Un helado, por favor.","Una torta, por favor.","No, gracias."]},{"es":"¿Y un café o un té?","en":"And a coffee or a tea?","answers":["Un café, por favor.","Un té, por favor.","No, gracias."]}]'::jsonb
  end)
where level = 'A2'
  and unit_id::text in ('e551cc4a-51f8-5bc3-b622-f282574765c7', 'cc27542c-c983-52aa-88c4-8fe075eb0a0f', 'c21af30e-a032-559c-88d9-f21ba6218c44')
  and not scenario ? 'beats';

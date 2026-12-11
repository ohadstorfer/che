// UGC hook → value → CTA reels (UgcListReel). line: 'moving' (Moving to Argentina, TOFU) | 'spanish' (Argentine Spanish, BOFU), see CONTENT.md. The hook is her cut out (src/ugc/cutout.py) over a Buenos Aires photo (node stock.mjs photo <id>); the points sit on Pexels stock clips (node stock.mjs get <id>).
// Since 2026-12-02 (user): no person in these reels, the hook is its line over an Argentina clip (02–07). People/UGC faces are only for the hook + demo reels.
const GUIDE = {word: 'GUIDE', line: 'and we’ll send you the free Argentine slang guide', by: 'by Posta: Argentinian Spanish'};

export const LISTS = [
  {
    id: 'ugc-list-01-moved',
    line: 'moving',
    hook: {text: 'The 3 things I wish someone told me before I moved to Argentina…', cut: 'DdR9YMHyMFk', photo: 'stock/photo-13216178.jpg', seconds: 4},
    points: [
      {text: '1. Argentines aren’t racist… they just don’t give a f*** 😭', sub: 'they’ll call you “negro” and “gordo” to your face', stock: 36053386, seconds: 4.6},
      {text: '2. Dinner at 10pm is EARLY', sub: 'nobody goes out before 1am', stock: 38106934, seconds: 3.9},
      {text: '3. The Spanish you learned won’t help much', sub: '“tú eres” → “vos sos”\n“venga” → “vení”', stock: 14907580, seconds: 5.2},
    ],
    cta: GUIDE,
  },
  // Moving facts from scripts/site/moving-facts.mjs (checked 30/11/2026). ok = why the clip fits (Argentina or generic).
  {
    id: 'ugc-list-02-first-month',
    line: 'moving',
    hook: {text: '3 mistakes everyone makes their first month in Argentina…', stock: 34636823, seconds: 4},
    points: [
      {text: '1. Showing up at 9 when they said 9', sub: 'with friends, 9 means 9:30\n(the doctor still wants you at 9)', stock: 8870318, seconds: 4.8, ok: 'genérico: señor esperando en un café, mira la hora'},
      {text: '2. Thinking “ahora” means now', sub: '“Ahora te llamo” can be\nin 10 minutes… or tonight', stock: 13801240, seconds: 4.6, ok: 'genérico: mujer hablando por teléfono en un banco'},
      {text: '3. Waiting for the bill to come', sub: 'it won’t, until you ask:\n“¿Me traés la cuenta?”', stock: 8870321, seconds: 4.6, ok: 'genérico: mujer sentada en un café (misma serie que el punto 1)'},
    ],
    cta: GUIDE,
  },
  {
    id: 'ugc-list-03-first-week',
    line: 'moving',
    hook: {text: '3 things that will shock you your first week in Argentina…', stock: 15125873, seconds: 4},
    points: [
      {text: '1. Everyone gets a kiss', sub: 'one, on the right cheek\nmen too, even people you just met', stock: 7119975, seconds: 4.6, ok: 'genérico: pareja recibiendo invitados con besos'},
      {text: '2. The whole group shares one straw', sub: 'that’s mate: one gourd,\none bombilla, passed around', stock: 34329184, seconds: 4.6, ok: 'título: cebando un mate tradicional'},
      {text: '3. People ask what you pay for rent', sub: 'it’s curiosity, not an interview\n“¡Uy, es una larga historia!”', stock: 13326104, seconds: 4.8, ok: 'genérico: dos hombres charlando en un café al aire libre'},
    ],
    cta: GUIDE,
  },
  {
    id: 'ugc-list-04-pack',
    line: 'moving',
    hook: {text: 'Don’t move to Argentina without these 3 things…', stock: 26543071, seconds: 4},
    points: [
      {text: '1. A type I plug adapter', sub: 'the sockets are 220 V\ncheck your chargers before you fly', stock: 7392786, seconds: 4.6, ok: 'genérico: mujer enchufando la notebook'},
      {text: '2. Your home number, still working', sub: 'your bank texts its codes there', stock: 7279035, seconds: 4.4, ok: 'genérico: mensaje que llega al celular'},
      {text: '3. Two cards from two banks', sub: 'if one gets blocked,\nyou can still pay', stock: 4872944, seconds: 4.6, ok: 'genérico: mano con una tarjeta'},
    ],
    cta: GUIDE,
  },
  {
    id: 'ugc-list-05-real-words',
    line: 'spanish',
    hook: {text: 'You’re not a real Argentinian if you don’t know these 3 words…', stock: 32936662, seconds: 4},
    points: [
      {text: '1. Boludo', sub: 'dude… or idiot\nthe tone decides', stock: 36053392, seconds: 4.6, ok: 'título: hinchas con camisetas (misma serie que la de ugc-list-01, otro clip)'},
      {text: '2. Fiaca', sub: 'too lazy to move\n“Hoy tengo fiaca”', stock: 4976895, seconds: 4.4, ok: 'genérico: mujer aburrida tirada en el sillón'},
      {text: '3. Morfar', sub: 'to eat\n“¿Vamos a morfar?”', stock: 32082663, seconds: 4.6, ok: 'genérico: carne a la parrilla cortada en una tabla, al aire libre'},
    ],
    cta: GUIDE,
  },
  {
    id: 'ugc-list-06-only-argentinians',
    line: 'spanish',
    hook: {text: 'Only Argentinians know what these 3 mean…', stock: 37052800, seconds: 4},
    points: [
      {text: '1. “Birra”', sub: 'beer\n“¿Vamos por unas birras?”', stock: 5847924, seconds: 4.4, ok: 'genérico: chops de cerveza en un bar'},
      {text: '2. “Joda”', sub: 'a party… or a joke\n“¿Es joda?” = are you kidding?', stock: 8688888, seconds: 4.8, ok: 'genérico: amigos de fiesta en un boliche'},
      {text: '3. “Al toque”', sub: 'right away\n“Voy al toque”', stock: 8052407, seconds: 4.4, ok: 'genérico: mujer caminando con el celular'},
    ],
    cta: GUIDE,
  },
  {
    id: 'ugc-list-07-not-from-here',
    line: 'spanish',
    hook: {text: 'Say these and every Argentinian knows you’re not from here…', stock: 35036252, seconds: 4},
    points: [
      {text: '“Fresa” ✗\n“Frutilla” ✓', sub: 'strawberry\n“un licuado de frutilla”', stock: 7930804, seconds: 4.4, ok: 'genérico: frutillas sobre un licuado'},
      {text: '“Aguacate” ✗\n“Palta” ✓', sub: 'avocado\n“tostadas con palta”', stock: 7597162, seconds: 4.4, ok: 'genérico: tostada con palta'},
      {text: '“¡Camarero!” ✗\n“¡Mozo!” ✓', sub: 'waiter\n“Mozo, ¿me traés la carta?”', stock: 6816195, seconds: 4.6, ok: 'genérico: mozo de chaleco en un café'},
    ],
    cta: GUIDE,
  },
];

// Pancho test (2026-12-06): ugc-list-05 with Pancho, the capybara, as the person in the hook (in front of the same clip) instead of the girl.
// pancho-think = Higgsfield t1/think.mp4 keyed off its mint background (the user picked it over Pancho with mate). Test only, not approved.
// 2026-12-07: the user asked for Pancho in every list reel → one pancho-think version of each of the 7.
for (const R of LISTS.filter(r => /^ugc-list-0[1-7]-[a-z-]+$/.test(r.id) && !r.test))
  LISTS.push({...R, id: `${R.id}-pancho-think`, test: true, hook: {...R.hook, cut: 'pancho-think', scale: 0.7}});

// 2026-12-07: four new list reels with Pancho (pancho-think, 0.7) in the hook from the start, in front of an Argentina clip. Topics from the Studio ugc-value ideas.
const PANCHO = {cut: 'pancho-think', scale: 0.7};
LISTS.push(
  {
    id: 'ugc-list-08-christmas',
    line: 'moving',
    hook: {text: '3 things nobody tells you about Christmas in Argentina…', stock: 19733270, seconds: 4, ...PANCHO, ok: 'genérico: árbol de Navidad gigante de noche, gente abajo'},
    points: [
      {text: '1. It’s 35°C', sub: 'Christmas is in summer:\npool all day, dinner outside', stock: 27682746, seconds: 4.4, ok: 'genérico: pileta de patio con cielo de verano'},
      {text: '2. It all happens at midnight', sub: 'on the 24th: fireworks, a toast, the gifts\n“¡Feliz Navidad!”', stock: 27852390, seconds: 4.8, ok: 'genérico: fuegos artificiales de noche (título en castellano)'},
      {text: '3. On the 25th, everyone’s asleep', sub: 'the party ended at 4am', stock: 7593905, seconds: 4.4, ok: 'genérico: mujer dormida, celular y reloj en la mesa de luz'},
    ],
    cta: GUIDE,
  },
  {
    id: 'ugc-list-09-asado',
    line: 'moving',
    hook: {text: '3 rules nobody tells you before your first Argentine asado…', stock: 38106941, seconds: 4, ...PANCHO, ok: 'parrilla de ladrillo con fuego, carne y chorizos (título dice uruguaya; es la misma parrilla)'},
    points: [
      {text: '1. Don’t touch the grill', sub: 'that’s the asador’s job\n(and his pride)', stock: 39895886, seconds: 4.4, ok: 'genérico: asador con pinza frente a la parrilla de leña'},
      {text: '2. Don’t fill up on chorizo', sub: 'it’s just the start,\nthe meat keeps coming for hours', stock: 41164167, seconds: 4.6, ok: 'genérico: bife y chorizos en la parrilla'},
      {text: '3. Clap for the asador', sub: '“¡Un aplauso para el asador!”', stock: 40366711, seconds: 4.4, ok: 'Argentina: familia comiendo asado, camisetas de fútbol argentinas en la pared'},
    ],
    cta: GUIDE,
  },
  {
    id: 'ugc-list-10-menu',
    line: 'spanish',
    hook: {text: '3 Argentine dishes that sound terrible in English…', stock: 33068676, seconds: 4, ...PANCHO, ok: 'título: calle de Buenos Aires (edificios del centro)'},
    points: [
      {text: '1. Bife de chorizo', sub: 'literally “sausage steak”\nreally: a thick strip steak, no sausage', stock: 35517037, seconds: 4.6, ok: 'genérico: bife grueso cortado en el plato'},
      {text: '2. Facturas', sub: 'literally “invoices”\nreally: pastries for the merienda', stock: 20416783, seconds: 4.6, ok: 'genérico: medialunas y facturas en platitos'},
      {text: '3. Vacío', sub: 'literally “empty”\nreally: the best cut of the asado', stock: 35601782, seconds: 4.4, ok: 'genérico: carne ahumándose en la parrilla'},
    ],
    cta: GUIDE,
  },
  {
    id: 'ugc-list-11-te-quiero',
    line: 'spanish',
    hook: {text: '3 ways Argentinians say “te quiero” without saying it…', stock: 34522630, seconds: 4, ...PANCHO, ok: 'título: camiseta de Messi y pelota de Argentina en el pasto'},
    points: [
      {text: '1. “¿Comiste?”', sub: 'did you eat?\n= I care about you', stock: 3198244, seconds: 4.4, ok: 'genérico: abuela trayendo una fuente de comida'},
      {text: '2. “Avisame cuando llegues”', sub: 'text me when you get home\n= I love you', stock: 6598883, seconds: 4.6, ok: 'genérico: mujer en la cama mirando el celular de noche'},
      {text: '3. “Llevate un abrigo”', sub: 'take a jacket\n(it’s 28°C outside)', stock: 8279340, seconds: 4.4, ok: 'genérico: mujer poniéndose un saco'},
    ],
    cta: GUIDE,
  },
);

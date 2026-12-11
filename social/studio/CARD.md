# How to read one viral post (the card)

You get an entry of `data/todo.json`: a post that beat its own account (`x` times the median of its 20 closest posts), its numbers, and 2 normal posts of the same account (`controls`). For each, look at `media/<key>/sheet.jpg` (frames with their second on top) and read `transcript.txt` when there is one. Look at the frames yourself; never describe what you didn't see.

Write `cards/<key>.json` (JSON only, all text in plain Rioplatense Spanish except quoted words, hooks for Posta in English, because Posta's videos are for English speakers). Fields:

```json
{
  "key": "tiktok-123",
  "resumen": "una frase: qué pasa en el video",
  "hook": {"visual": "qué se ve en el segundo 0–1", "texto": "texto exacto en pantalla, o null", "dicho": "primeras palabras dichas, o null",
           "tipo": "pregunta|curiosidad|identidad|error|contra|prueba|resultado|escena|lista|desafio", "concreto": 3, "promesa_en": 0.5, "por_que_frena": "una frase"},
  "valor": {"promesa": "qué espera recibir quien mira", "paga_en": 18, "ritmo": [{"t": 0, "que": "…"}, {"t": 4, "que": "…"}], "tension": "qué queda sin resolver y hasta cuándo",
            "motivo": ["identidad|utilidad|risa|asombro|debate|desafio|ternura|bronca"], "a_quien_se_lo_mandas": "una frase concreta"},
  "cta": {"pedido": "seguir|guardar|comentar|mandar|link|app|ninguno", "texto": "exacto o null", "en": 30, "donde": "contenido|pantalla_final|caption|ninguno", "producto_en_contenido": false},
  "contraste": {"tiene_y_los_normales_no": ["…"], "igual_en_los_normales": ["…"], "formato_en_controles": [false, true]},
  "otras_explicaciones": ["tema del momento", "sonido", "personaje ya conocido", "suerte"],
  "formato": {"slug": "from formats.json, or a new kebab-case one", "nombre": "…", "jugada": "una frase reutilizable: qué se hace"},
  "posta": {"sirve": "alta|media|baja", "por_que": "…", "hook_en": "on-screen hook in English", "valor": ["paso 1", "paso 2"], "cta_en": "…", "se_hace_con": "qué tenemos hoy para hacerlo (Pancho, celeb, versus, literal, carrusel, selfie IA, grabación de la app, Hablar)", "prueba": "una sola variable a cambiar y qué número mirar"},
  "nota": "B si el formato aparece en 3+ cuentas, C una cuenta, D un solo posteo (lo recalcula el código)"
}
```

Rules
- `concreto` 1 (vague) to 5 (very specific). `promesa_en`: second at which a new viewer knows what they will get.
- Never write that it went viral *because of* something. Public numbers can't prove it. Say what it has that the normal ones lack.
- `formato_en_controles`: same order as `controls`; true if the control uses the same move. If both are true the move is not what made the difference; say so.
- Ratios are against the account's usual per view: shares high = people send it, saves high = they want it again, comments high = they argue or take part. Use them, don't guess against them. A comment-keyword CTA inflates comments.
- `igual_en_los_normales` matters as much as what is different.
- `sirve`: honest. Copy the structure, never their words, character, face, sound or images.
- Posta = iOS/Android app to learn Argentine Spanish (vos, slang, short lessons, voice chats with Pancho the capybara). Its TikTok holds people about 4 s of 20–45 s and gets almost no shares: prefer ideas that fix the first 3 seconds or give a reason to send it. Hooks in natural American English. Never promise it's free. Always vos, never usted/tú for Argentina. Say "Argentine Spanish" facts only if certain.
- Reuse slugs in `formats.json` when the move is the same.

# Selfie hook + whatever is cheap: what to make

Read `PANCHO.md` (shape of each item, rules) and these differences. Goal: videos made with what we have or is almost free: selfie reactions (`ugc.json`), free vertical clips of Argentina (`broll.json`: id → what it shows; thumbnails data/broll/<id>.jpg, sheets data/broll-NN.jpg), Pancho's drawings, recordings of the app, invented chats, text, music. Kit entries: `ugc` in kit.json (and `reel` for the Pancho parts).

Each beat of `guion`: `{"t": 0, "que": "…", "texto": "on-screen line", "ugc": "gesture id"}` or `"broll": <pexels id>` or `"app": "clase|palabras|cultura|llamada|correccion|racha|cierre"` or `"pose"/"objeto"` (Pancho). One picture per beat (a `partida` may have two: e.g. `ugc` + `broll`). `nuevo`: gestures that must be generated (state `generar`/`foto`), each about US$0.18. Put `"costo": <number in US$>`.
`es` is always "reel"; `de`: where the move comes from (posteo / formato / hook / idea, as in PANCHO.md).

What we know: 3.9 s watched on average, 0.6 shares per 1,000. A silent selfie with one line holds because you read a secret on a face; it dies when the line could be for any app. Reading time: 3 words a second, max 13 words on screen at once. The clip must add or contradict, never decorate: "quick goodbye" over a 40-minute doorway; "he said it's close" over a highway at sunset.

Honesty (hard rules)
- The faces are AI people (TikTok/Instagram's AI label goes on) or the 14 cleaned clips marked `recortado` in ugc.json, which the user says we may use. Other clips from someone's account: not without asking the user. Over a `recortado` face: second-person jokes only; nothing said as her life, her words or her opinion of Posta; nothing that mocks her looks or body.
- The `recortado` clips have an arc (surprise → laugh, thinking → hand on mouth): use the arc. `se-rie` already exists as a transparent cut-out; the others take ~2 minutes with src/ugc/cutout.py. Same woman in all 14: don't use one clip twice in a week.
- An invented person never gives a testimonial: no "I used this app and…", "the only thing that worked for me", "my teacher told me", no fake years married, no results, no "I found this app". Text is a POV, a joke, a question, or the brand talking. The app may appear as what happens next in the story, or as Posta speaking ("we made an app for that").
- Stock people: never as if they recommended us or were the ones mocked; no health, dating-profile, crime or racism claims over an identifiable face. Prefer crowds, hands, backs, places, food. A clip marked `generico` may not be presented as Argentina; `no` is not used.
- Nothing false about Argentina; warm; no politics, race, Malvinas; no pretending to film a real event.

# Hooks v2 — carousels and reels (draft for review, 2026-11-23)

Nothing here is live. Current hooks live in `social/src/carousel/carousels.mjs` (`kicker`), `social/approved/hooks.mjs` (captions) and inside rendered reels (first frame).

## Why the current ones are weak

- They **describe** the post ("How Argentines talk about work", "4 ways to use it") instead of creating tension.
- "Can you understand X?" and "Only 1% of Spanish learners…" repeat on most reels, so they stop working.
- No threat, no stakes, no outsider: nothing makes the viewer feel they personally are at risk of looking dumb.

## The rules (hook psychology)

1. **Outsider fear (strongest for us).** "Say X and they know you're a tourist." Nobody wants to look like a gringo. Name the wrong word they probably use.
2. **Correct a belief.** "Your Spanish teacher was wrong about…", "It doesn't mean what you learned in class."
3. **Warning / prohibition.** "Never say X in Argentina." Negatives beat positives in a feed.
4. **Specific number + specific group.** "3 mistakes Americans always make in Buenos Aires." The group sees itself; everyone else wants to check.
5. **Curiosity gap.** Show the problem, hide the answer: the word or the meaning comes on slide 2, never on the cover.
6. **Challenge / self-test.** "Bet you get 0 of 3." Used once in a while, not on every post (the "Only 1%" problem).
7. **A scene, not a topic.** "Your first asado in Buenos Aires…" beats "Food edition".
8. **Short.** Under ~10 words, readable in 1.5 s, one idea. The cover has the hook and nothing else.
9. **Pay it off on slide 2.** Answer the hook right away or people feel tricked and swipe off (kills retention).
10. **Controversial ≠ offensive.** Spain vs Argentina and "your textbook is wrong" are fair fights. No mocking nationalities, never spell insults in captions.

## New carousel structure (5 slides)

1. **Hook** (cover): one line from the lists below, big, nothing else.
2. **Value 1**
3. **Value 2**
4. **Value 3** — the best use / pair goes last, so they reach the CTA.
5. **App + CTA**: Pancho + phone. "Want to sound like this? **Comment APP** and I'll DM you the link."

Notes:
- Word carousels keep their 3 strongest uses (today 3–5). Drake keeps its 3 strongest pairs (today 5).
- **The APP DM only reaches test accounts until Meta App Review passes.** Until then real people who comment get nothing. Also: TikTok has no comment→DM, so TikTok's last slide says "Link in bio".
- The `meta-comments` function knows GUIDE / VOS / LEARN today; APP needs to be added (DM = store link).

## Word carousels — new covers

| Carousel | Today | New hook |
|---|---|---|
| posta | You'll hear it 100 times a day in Buenos Aires | No textbook teaches this word. Argentines say it all day |
| dale | The most useful word you'll learn in Argentina | Stop saying "vale". In Argentina it's one word |
| che | Say it once and you already sound Argentine | Why all of Latin America calls Argentines "Che" |
| boludo | The most Argentine word there is | This insult is also how Argentines say "my friend" |
| quilombo | You'll need this one on day one | The first word you'll need when things go wrong in Buenos Aires |
| tipo | Argentines drop it into almost every sentence | Argentines can't finish a sentence without this word |
| onda | How Argentines talk about vibes | If an Argentine says you have "mala onda", it's bad news |
| toque | The tiny word Argentines use for everything | Argentines ask for "un toque" of everything. Here's why |
| bancar | One verb, four very different meanings | "Te banco" doesn't mean "I bank you" |
| copado | How Argentines say something is cool | Nobody in Argentina says "guay". They say this |
| joda | Argentina's favorite word for fun | Rude in Spain. A party in Argentina |
| zarpado | For when normal words aren't enough | The word Argentines use when something is too much |
| flashear | The Argentine verb for a wild imagination | If an Argentine says "flasheaste", you got it wrong |
| laburo | How Argentines talk about work | Argentines don't "trabajan". They "laburan" |
| fiaca | The word for that lazy Sunday feeling | Argentines have a word for Sunday laziness. English doesn't |
| chamuyo | Argentines are experts at this | Argentines are famous for this. Now you'll catch it |
| cualquiera | It doesn't mean what you learned in class | "Cualquiera" doesn't mean what your teacher said |
| ya fue | The Argentine way to say "forget it" | The 2 words Argentines use to drop anything |
| pedo | The rudest word you'll use every day | It means "fart". Argentines use it 5 other ways |
| ni | The tiny word Argentines use to say no | Argentines say no with just 2 letters |
| re | The two letters that make you sound Argentine | Add these 2 letters and you instantly sound Argentine |
| viste | Argentines end half their sentences with this | "¿Viste?" Nobody is asking if you saw anything |
| mal | In Argentina, "mal" can be very good | In Argentina, "mal" can mean really good |
| bardo | Like quilombo, but younger | The word young Argentines use for a mess |
| garrón | For when life goes wrong | When everything goes wrong, Argentines say one word |
| pibe | You'll hear it on every corner | Say "chaval" in Argentina and they'll laugh. Say this |
| mango | It's not the fruit | Ask for "un mango" in Argentina. You won't get fruit |
| gil | The classic Argentine insult | Don't call anyone this in Argentina (unless you mean it) |
| cagar | Rude, yes. But you'll hear it every day | Rude? Yes. Will you hear it every day? Also yes |
| mandar | A simple verb with secret meanings | A boring verb with secret Argentine meanings |
| bajón | For sad days and hungry nights | One word for sadness AND late-night munchies |
| ponele | One word for "let's say" | The word Argentines use when they're not sure |
| trucho | When something isn't what it looks like | If it's "trucho", don't buy it |
| tranqui | The word that calms every Argentine | Say this and any Argentine calms down |
| hinchar | From football to your annoying cousin | If an Argentine says "no me hinches", stop talking |
| rajar | How to leave fast in Argentina | How Argentines say "let's get out of here" |
| cancha | It's not just a football field | "Cancha" isn't just a football field |
| pinta | A small word for plans, looks and feelings | "¿Pinta?" The 1-word way Argentines make plans |
| colgar | For when your brain leaves the room | Argentines "hang" all the time. Not how you think |
| cortar | Cut it out, literally | "¡Cortala!" What Argentines say when you're too much |
| andar | The verb Argentines use for everything | "¿Cómo andás?" Your textbook never taught this greeting |
| ahí | A small word with a lot of jobs | "Ahí" doesn't always mean "there" in Argentina |
| medio | How Argentines say things without saying them | How Argentines say no without saying no |
| nada | It means nothing. That's the point | Argentines start sentences with "nada". It means nothing |
| zafar | The survival verb of Argentina | The verb every Argentine student lives by |
| bola | Round, rude and everywhere | Careful: "bola" can be very rude in Argentina |
| flaco | You don't have to be thin for this one | In Argentina you can call a big guy "flaco" |
| pucho | It starts with a cigarette | Ask for a "pucho" in Argentina and see what you get |

## Drake carousels — new covers

The cover becomes the hook line (today the hook is only in the caption).

| Drake | New hook |
|---|---|
| 01 everyday | 5 words that scream "I learned Spanish in school" |
| 02 food | Ask for "fresas" in Argentina and they'll know you're not from here |
| 03 vos | Argentines never say "tú". Not once |
| 04 small talk | Say "vale" in Buenos Aires and everyone knows you're foreign (keep) |
| 05 city | Nobody in Buenos Aires takes the "metro" |
| 06 home | Ask for a "camiseta" and Argentines know you're a tourist |
| 07 fruit & veg | Every word changes at an Argentine fruit stand |
| 08 breakfast | Order a "cruasán" in Buenos Aires and get corrected |
| 09 food & drinks | In Argentina a hot dog is called "Pancho". Really |
| 10 classics | Call it "barbacoa" and you're not invited to the asado |
| 11 house | Argentines don't have "grifos". They have this |
| 12 clothes | Say "calcetines" and every Argentine knows you're foreign |
| 13 people | In Argentina, "tía" only means your aunt |
| 14 describing | What Argentines say about you behind your back |
| 15 insults | 5 insults you'll hear before you learn "hello" |
| 16 reactions | React like this and Argentines will think you're local |
| 17 phrases | Spaniards say "mogollón". Argentines never would |
| 18 verbs | Never say "coger" in Argentina. Here's why (keep) |
| 19 slang verbs | Verbs no Spanish class will ever teach you |
| 20 night out | Don't ask for the "discoteca" in Buenos Aires |
| 21 money | Someone asks you for "una luca". How much is it? |
| 22 school | Studying in Argentina? Don't ask for a "bolígrafo" |
| 23 car | Hitchhiking in Argentina? You don't "hacer autostop" |
| 24 jobs | Call the waiter "camarero" and they'll know you're new (keep) |
| 25 health | Ask for a "tirita" in Argentina and get a blank stare |
| 26 time & place | Say "aquí" and Argentines know you're not from here |
| 27 commands | Every command you learned in class sounds foreign in Argentina |
| 28 pronouns | Forget "vosotros". Nobody in Argentina says it |
| 29 animals | This is a capybara. Argentines call it something else |
| 30 vesre | Argentines say some words backwards. Can you read these? |

## New series ideas (the user's examples, built out)

Same 5-slide shape. These are new carousels, to write after the covers above are approved.

- If you say this in Buenos Aires, they already know you're a tourist
- 3 mistakes Americans always make speaking Spanish in Argentina
- 3 mistakes Brazilians always make in Argentina
- 3 mistakes Russians always make speaking Spanish in Argentina
- 3 mistakes Israelis always make in Argentina
- 3 Spanish words that are rude ONLY in Argentina
- Your Spanish teacher lied to you about these 3 words
- 3 things you should never say at an Argentine asado
- Mexicans say it this way. Argentines would never
- 3 words a Spaniard can't say in Argentina without everyone laughing

## Reels — first frame + caption

The on-screen text in the first second matters more than the caption. Changing it means re-rendering.

**Celeb reels** — drop "Can you understand…?" and "Only 1%" as the default. Lead with the drama of the clip:

| Reel | New hook |
|---|---|
| Messi "¿Qué mirás, bobo?" | Messi lost it on live TV. Do you know what he said? |
| Milei "pelotudos" | The president of Argentina said THIS. Did you catch it? |
| Messi oveja | Messi told a joke only Argentines get |
| Messi vergonzoso | Someone called Messi THIS. Did you catch it? |
| Messi vino + Sprite | Messi's favorite drink would horrify Europeans |
| Messi nada que decir | Messi promised a speech. Then said this |
| inspector "atiendo boludos" | The most Argentine answer a worker ever gave |
| dad + tree | One tree in the whole field. Guess what happened |
| kid "jugo feo" | This kid's answer is 100% Argentine |

**Series formulas**

- **Versus (Pancho vs Pancho):** "Spain says this. Argentina says THIS." / "A Mexican and an Argentine walk into a bar…"
- **Box (puteadas):** "Spain vs Argentina: who insults better?" — fights are the controversy; let people pick a side in the comments.
- **Literal (Drake-Pancho):** "Translate this literally and Argentines will laugh at you"
- **Word of the Day quiz:** "90% of learners get this wrong. You?" (use sparingly)
- **Guess before Drake:** "Score 5/5 and you can move to Buenos Aires"

## Next steps (after approval)

1. Covers → `carousels.mjs` / `drakes.mjs`, 3 uses/pairs each, new APP ending slide; re-render all 78 (free, local).
2. Captions → same hook on line 1 (`hooks.mjs`).
3. Add APP keyword to `meta-comments` (DM = store link). Real DMs need Meta App Review.
4. Celeb reel first-frame text → re-render the 18 Pancho reels.
5. Swap the queued posts (delete Buffer posts + unschedule + refill).

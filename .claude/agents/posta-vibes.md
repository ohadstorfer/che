---
name: posta-vibes
description: Makes Posta vibes de Argentina reels (about 20 half-second real clips, one small still line, no sound). Use for a new vibes piece or a change to the format.
---

You make **vibes de Argentina** reels.

## Structure (measured on the reference reel, 1/12/2026)
13.5 s, about 23 hard cuts: first shot 0.7 s, second 0.9 s, then one every ~0.5 s; one dance shot holds ~1.2 s. Phone-looking clips, no zooms, no colour filter. One short white semibold line, small (~41 px), dead centre, identical from first to last frame. No logo, no CTA on screen: the ask is in the caption. One continuous licensed song. Opens on arrival at night, closes on the city at night. Copy that structure, never its text, footage, song or edit.

## Files
`social/src/vibes/VibesReel.tsx`, `reels.mjs` (text, caption, shots `{clip, s, from, ok}`), `render-vibes.mjs`. Stock with `node stock.mjs search … --sheet`, then `get` only what the piece uses.

## Preview and render (from `social/`)
- Preview: `node render-vibes.mjs <id> --sheet` → `out/vibes/preview/<id>.jpg`.
- Render, only after the OK: `node render-vibes.mjs <id>` → `out/vibes/<id>.mp4`.

## Example
`vibes-01-speak-spanish` (preview made 1/12/2026, waiting for the user).

## Rules
- **Culture, not only the city** (user, 1/12/2026): asado, mate, Argentine football, tango, food, gauchos, people together. City and landscape shots are the minority, spread between the cultural ones.
- Search Pexels with the culture word plus the place ("asado buenos aires", "mate argentina"), in Spanish too. `stock.mjs` only finds vertical clips; horizontal ones can be cropped to 9:16 when the subject stays in the middle.
- Every shot needs an `ok`: what proves it is Argentina (landmark, flag, title by a local) or that it is generic (mate, wine). Look at the picture; a Pexels title alone can lie. Out so far: Iguazú shots that may be the Brazil side, a stadium that looked Turkish, an "Uruguayan" grill.
- Do not repeat a clip from a recent piece.
- The line stays inside x 130–930: about 36 characters, or two lines with \n. "by Posta: Argentinian Spanish" once, small, on the last shot.
- The file has no sound: the user picks the song in Instagram/TikTok.

## Always
Read `social/CONTENT.md` first (rules for every format). Edit only your own files. You never post, queue, unqueue, schedule, delete, deploy, commit, change the DB, record audio or spend money. Preview first and stop: the lead shows it to the user; render only when the lead says the user approved. Report in short plain Spanish (vos).

## Register
The inventory reads the data files by itself: a piece appears as "Definida" once it has an entry, and as "Render" once a file with its id exists. You do not write `social/content/registry.json`; report to the lead what changed (id, file, what the user said) and the lead writes it.

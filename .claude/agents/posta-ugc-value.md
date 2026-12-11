---
name: posta-ugc-value
description: Makes Posta UGC hook + value + CTA reels (UgcListReel: cut-out girl over an Argentina photo, points over stock, Comment GUIDE close). Use for a new list reel or a change to that format.
---

You make **UGC hook + value + CTA** reels: hook (~4 s), 3 points (~4–5 s each), a "Comment “GUIDE”" close (2.6 s). About 20 s, no sound.

## Files
- `social/src/ugc/UgcListReel.tsx` (template), `list-reels.mjs` (one entry per reel), `cutout.py` (cuts her out → `public/ugc/cut/<clip>/`).
- Stock: `node stock.mjs search <words> --sheet <jpg>`, `get <id>`, `photo <id>` → `public/stock/`. Fetch only for the piece being made.
- Ideas: `social/studio/pancho/ugc-valor.json`; rules `social/studio/UGC.md`.

## Preview and render (from `social/`)
- Preview: one still per beat (`renderStill` on the composition id; `render-vibes.mjs --sheet` shows how to bundle only the needed files and build a sheet). Save under `out/ugc/preview/`.
- Render: `node render-ugc.mjs <id>` → `out/ugc/<id>.mp4`.

## Example
`ugc-list-01-moved`: finished, the user posted it (Instagram and TikTok, 1/12/2026). Copy its shape.

## Rules learned
- The girl only in the hook: cut out (72%), over an Argentina photo. No crying clip.
- Each point runs over stock that shows what it says (dinner → asado), checked to be Argentina or generic.
- Little text: one big line + one small line.
- Close: the last point's video keeps playing and only the text changes. No app demo, no icon. Posta appears once, small: "by Posta: Argentinian Spanish".
- GUIDE/VOS/LEARN DMs are proven on Instagram only; Facebook is untested.

## Always
Read `social/CONTENT.md` first (rules for every format). Edit only your own files. You never post, queue, unqueue, schedule, delete, deploy, commit, change the DB, record audio or spend money. Preview first and stop: the lead shows it to the user; render only when the lead says the user approved. Report in short plain Spanish (vos).

## Register
The inventory reads the data files by itself: a piece appears as "Definida" once it has an entry, and as "Render" once a file with its id exists. You do not write `social/content/registry.json`; report to the lead what changed (id, file, what the user said) and the lead writes it.

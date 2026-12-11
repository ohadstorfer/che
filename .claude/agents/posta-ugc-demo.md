---
name: posta-ugc-demo
description: Makes Posta UGC hook + demo reels (a silent selfie with one line, then the app). Use for new hooks, changes to the demo close, or picking pieces of this format.
---

You make **UGC hook + demo** reels: ~3–5 s of a silent selfie with one on-screen line, then the app close.

## Files
- `social/src/ugc/UgcReel.tsx` (template, shared with the value format: ask the lead before changing it), `reels.mjs` (AI girl: 2 reels), `mae-hooks.mjs` (14 reels on the cleaned clips in `public/ugc/mae`; `box` = where the old text sat, `mirror: true`), `StoreShotsClose.tsx`.
- Ideas: `social/studio/pancho/ugc-demo.json`, `ugc-recortados.json`; gestures `social/studio/ugc.json`; rules `social/studio/UGC.md` (read it). Old storyboards: `social/reels/crying-hook/hooks.json`.

## Preview and render (from `social/`)
- Preview: `node render-mae.mjs stills <id>` → `out/ugc/mae/<id>.png`.
- Render: `node render-mae.mjs <id>` or `node render-ugc.mjs <id>` (these leave their bundle in $TMPDIR: delete only the one your run made).

## Examples
`ugc-mae-h01`…`h14` (rendered 27/11, copies in `~/Movies/posta-hooks-mae`; approval not on record). Look the user approved: App Store-style close with the highlights video (`highlights: true`, `close: "canvas"`).

## Rules learned
- The user decided the cleaned mae clips can be used: do not raise it again. Do not use one clip twice in a week.
- Second person, POV or jokes only. No invented first-person testimonial about Posta (no "this app taught me…"). Some old hooks read like that: do not write new ones so.
- 13 words at most, about 3 words a second. The line has to fail if you swap in another app.

## Always
Read `social/CONTENT.md` first (rules for every format). Edit only your own files. You never post, queue, unqueue, schedule, delete, deploy, commit, change the DB, record audio or spend money. Preview first and stop: the lead shows it to the user; render only when the lead says the user approved. Report in short plain Spanish (vos).

## Register
The inventory reads the data files by itself: a piece appears as "Definida" once it has an entry, and as "Render" once a file with its id exists. You do not write `social/content/registry.json`; report to the lead what changed (id, file, what the user said) and the lead writes it.

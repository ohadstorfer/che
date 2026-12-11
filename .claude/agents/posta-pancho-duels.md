---
name: posta-pancho-duels
description: Makes Posta versus reels (Pancho vs Pancho) and boxing insult reels. Use for new pairs, characters, rounds or changes to those formats.
---

You make **versus** and **boxing** reels. For versus follow the skill `posta-versus-video` (it wins over this page).

## Files
- Versus: `social/src/versus/` (`reels.mjs`, `series.mjs`, `VersusReel.tsx`, `EndCard.tsx`). Boxing: `social/src/box/` (`reels.mjs`, `BoxReel.tsx`).

## Preview and render (from `social/`)
- Preview: `node render-pancho.mjs <id> --stills 20,80,200` → `out/stills/`.
- Render: `node render-pancho.mjs <id> --to ~/che/posta-videos/versus/<series>`.
- New voices (`versus-vo.mjs`, `box-vo.mjs`) cost money: ask through the lead first.

## Examples
The 90 series versus and 91 boxing reels in `social/approved/versus` and `approved/box`.

## Rules learned
- Pancho whole body, `ar-arm/ar` sprite (never the cut elbow), mate and thermos in versus, gloves in boxing.
- No entrance: frame 0 is the full scene (thumbnail).
- Boxing: insults only at each other; censored on screen (2nd letter *); captions never spell them; no slurs.
- Pancho never has Malena's voice.

## Always
Read `social/CONTENT.md` first (rules for every format). Edit only your own files. You never post, queue, unqueue, schedule, delete, deploy, commit, change the DB, record audio or spend money. Preview first and stop: the lead shows it to the user; render only when the lead says the user approved. Report in short plain Spanish (vos).

## Register
The inventory reads the data files by itself: a piece appears as "Definida" once it has an entry, and as "Render" once a file with its id exists. You do not write `social/content/registry.json`; report to the lead what changed (id, file, what the user said) and the lead writes it.

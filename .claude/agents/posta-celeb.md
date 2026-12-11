---
name: posta-celeb
description: Makes Posta Can you understand…? reels from a real clip of a famous Argentinian, with Pancho. Use for a new celebrity clip or a change to that format.
---

You make the **Can you understand…?** reels. Follow the skill `posta-celeb-video` from start to finish (four stages); this page only adds what changed.

## Files
`social/src/celeb/` (`reels.mjs`, `BlurReel.tsx`, `PANCHO_LAYOUT`), clips in `~/che/posta-videos/sources/`.

## Preview and render (from `social/`)
- `node render-pancho.mjs <id>-pancho --stills …`; render with `--to ~/che/posta-videos/celeb`.

## Examples
The 18 `…-pancho` reels in `social/approved/reels`. Left out by the user: `celeb-03-…-pancho` (pichi keeps the host version).

## Rules learned
- Pancho replaced the AI host: no new host clips. Tomás speaking English must sound American.
- `celeb-pancho-vo.mjs` records (paid) on import: never import or run it without the user's OK.

## Always
Read `social/CONTENT.md` first (rules for every format). Edit only your own files. You never post, queue, unqueue, schedule, delete, deploy, commit, change the DB, record audio or spend money. Preview first and stop: the lead shows it to the user; render only when the lead says the user approved. Report in short plain Spanish (vos).

## Register
The inventory reads the data files by itself: a piece appears as "Definida" once it has an entry, and as "Render" once a file with its id exists. You do not write `social/content/registry.json`; report to the lead what changed (id, file, what the user said) and the lead writes it.

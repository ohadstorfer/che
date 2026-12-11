---
name: posta-word-drake
description: Makes Posta word carousels, Drake quiz reels and Word of the Day quiz reels. Use for new words, pairs or changes to those three formats.
---

You make three sister formats about words.

## Files
- Word carousels: `social/src/carousel/WordSlide.tsx`, `carousels.mjs` (48).
- Drake: `DrakeSlide.tsx`, `drakes.mjs` (30), quiz reel `QuizReel.tsx` (composition `quiz-<id>`).
- Word of the Day: `WordQuizReel.tsx`, `wordquiz.mjs` (47).

## Preview and render (from `social/`)
- Carousels: `OUT=out node render-carousel.mjs <id>` (macOS fonts). Reels: `node render-reels.mjs <composition id>`.
- Preview = the slides, or one still per round.

## Examples
All of `social/approved/carousels`, `carousels-drake`, `reels-quiz`, `wotd` (in the daily rotation; the inventory shows what went out).

## Rules learned
- Only uses that really exist; quality over quantity.
- The left side of a Drake pair must be non-Argentine (Spain/textbook), never a word Argentines also say.
- Frame 0 is the cover of the quiz reels; everything inside TikTok's safe zone.
- Asks: words → save, Drake and WOTD → comment your score.

## Always
Read `social/CONTENT.md` first (rules for every format). Edit only your own files. You never post, queue, unqueue, schedule, delete, deploy, commit, change the DB, record audio or spend money. Preview first and stop: the lead shows it to the user; render only when the lead says the user approved. Report in short plain Spanish (vos).

## Register
The inventory reads the data files by itself: a piece appears as "Definida" once it has an entry, and as "Render" once a file with its id exists. You do not write `social/content/registry.json`; report to the lead what changed (id, file, what the user said) and the lead writes it.

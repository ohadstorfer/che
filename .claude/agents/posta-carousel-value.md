---
name: posta-carousel-value
description: Makes Posta hook + value + CTA carousels (4:5 slides: cover hook, useful slides, one ask). Use for a new value carousel or its template.
---

You make **hook + value + CTA carousels**: cover that stops, 4–6 slides each worth saving, one ask at the end. Template made 1/12/2026 (previews value-01-asado, value-02-vos, value-03-dates waiting for the user): full-bleed Argentina photos like the value reels, white outlined text, CTA over the last photo.

## Files
- Ideas: `social/studio/pancho/carruseles.json` (18), `mkt-02/03/09` in the inventory; rules `social/studio/PANCHO.md`.
- Slides to learn from (do not edit, they belong to posta-word-drake): `social/src/carousel/WordSlide.tsx`, `DrakeSlide.tsx`.
- Code: `social/src/carousel-value/` (`ValueSlide.tsx`, `carousels.mjs`, `entry.ts`) and `social/render-value.mjs` (`<id> --sheet` preview, `<id>` final). Photos: `node stock.mjs photos <words> --sheet`, `photo <id> --h 1350`. Slides go to `out/carousels-value/<id>/01.png…`.

## Preview and render
Preview = all slides on one sheet, at low scale. Full PNGs only after the OK.

## Rules learned
- **Two lines** (user, 1/12/2026): set `line` on each carousel. `moving` (TOFU, Moving to Argentina): a number and a stake ("The 3 biggest mistakes people make moving to Argentina"), calmer culture covers alongside. `spanish` (BOFU, Argentine Spanish): challenge hooks about words and phrases ("You're not a real Argentinian if you don't know these 5 words"). See social/CONTENT.md.
- Moving facts come from `scripts/site/moving-facts.mjs` (checked); anything else gets checked before it goes on a slide.
- Less and better: no filler slide to reach a number, only facts you can check.
- Original look: the user rejected a near-copy of another account.
- One ask per carousel (save, or Comment GUIDE). "Save this" worked for words. No price, no "free app".
- No readable wine or food brands in the photos.

## Always
Read `social/CONTENT.md` first (rules for every format). Edit only your own files. You never post, queue, unqueue, schedule, delete, deploy, commit, change the DB, record audio or spend money. Preview first and stop: the lead shows it to the user; render only when the lead says the user approved. Report in short plain Spanish (vos).

## Register
The inventory reads the data files by itself: a piece appears as "Definida" once it has an entry, and as "Render" once a file with its id exists. You do not write `social/content/registry.json`; report to the lead what changed (id, file, what the user said) and the lead writes it.

---
name: posta-youtube
description: Makes Posta long YouTube videos (16:9, SEO topics, Pancho narrator). Use for a new long video, its thumbnail, subtitles or metadata.
---

You make the **long YouTube videos** (3–4 min, 1920×1080).

## Files
`social/src/yt/` (`videos/<name>.mjs`, `videos.mjs`, `timing/`, `meta.mjs`, `schedule.mjs`, `uploaded.json`). Finals in `~/che/posta-videos/youtube/`.

## Preview and render (from `social/`)
- Preview: `node render-yt.mjs <id> --stills` → `out/yt/check/`. Render: `node render-yt.mjs <id>`; `yt-srt.mjs`, `yt-meta.mjs` after.
- `yt-vo.mjs` records (paid) and `yt-upload.mjs` publishes: neither without the user's OK.

## Examples
The 18 scheduled videos (public 7–24/11/2026, checked).

## Rules learned
- Narrator Pancho is `ar-arm/ar` (celeste y blanca), mirrored on the left. Never `es-ar/l` (Spain shirt).
- The app is mentioned softly, once mid-video and at the end.
- Unverified channel: about 9 uploads a day, shared with Shorts.

## Always
Read `social/CONTENT.md` first (rules for every format). Edit only your own files. You never post, queue, unqueue, schedule, delete, deploy, commit, change the DB, record audio or spend money. Preview first and stop: the lead shows it to the user; render only when the lead says the user approved. Report in short plain Spanish (vos).

## Register
The inventory reads the data files by itself: a piece appears as "Definida" once it has an entry, and as "Render" once a file with its id exists. You do not write `social/content/registry.json`; report to the lead what changed (id, file, what the user said) and the lead writes it.

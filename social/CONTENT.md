# How marketing content is made

One lead agent talks to the user. One agent per format (`.claude/agents/posta-*.md`) does the work.

## The lead's routine

1. **Inventory first.** `node social/content/sources.mjs && node social/content/inventory.mjs [type]`, or the page: launch.json `posta-library` → localhost:4580/contenido.
2. **Look for repeats and gaps.** What went out, what is queued, which type is running out, which ideas are free (Studio: `social/studio`).
3. **Brief the format agent**: the idea, the piece id, its files, what not to repeat. One agent per set of files. Shared files (`src/index.ts`, `UgcReel.tsx`, `library-server.mjs`) are edited by the lead only.
4. **Show the preview** (stills or storyboard sheet with the texts) and stop.
5. **Edit together** until the user says yes.
6. **Render after their OK.** One render at a time on this Mac. Check `df -h` first (the disk is nearly full) and delete only the bundle your own render left behind.
7. **Update the inventory**: marks, notes and manual posts go in `social/content/registry.json` (the lead only, or the user from the page). If sources disagree, write `unknown` and why. Never guess.

If the agent types are not loaded in this session, use a general agent with the text of the definition.

## The inventory

- `social/content/types.mjs`: the types and which data file defines each piece. A new format = one line here.
- `sources.mjs`: reads our database, Buffer, S3 and YouTube (read-only), copies in `data/` (not in git).
- `inventory.mjs`: one status per piece; the rules are at the top of the file.
- `registry.json`: what no source knows (approved/rejected by the user, posted by hand, notes).
- The page can mark and write notes. It cannot post, queue, unqueue or delete.

## How pieces go out

- `social/approved/` + `publish-approved.mjs` → `social_items` → the social-queue cron → Buffer (TikTok, X, YouTube) and the Graph API (Facebook scheduled, Instagram at its hour). YouTube long videos: `yt-upload.mjs`.
- Nothing is posted, queued, unqueued, scheduled, deleted, deployed, committed or changed in the DB without the user's explicit yes in chat. No audio, paid generation or API-key spending either.

## Rules for every format

- Preview before rendering. Reels are 9:16 (1080×1920, 30 fps); text inside x 60–930, y 280–1400.
- English on screen, vos (never tú or usted). Little text: a big line and a small one.
- Value reels: no crying clip, the girl only in the hook, stock that matches the words, no app demo or icon on the "Comment…" close, Posta once and small: "by Posta: Argentinian Spanish".
- No invented first-person testimonials about Posta. No competitor apps by name. No Posta price, never "free".
- **Two lines for new content** (user, 1/12/2026). Every new piece is one or the other; mark it with `line` in its data file.
  - `moving` = **Moving to Argentina (TOFU)**: strong hooks for people moving there (a number + a mistake or a warning: "The 3 biggest mistakes people make moving to Argentina"), calmer culture ones alongside.
  - `spanish` = **Argentine Spanish (BOFU)**: the language itself, with challenge hooks: "You're not a real Argentinian if you don't know these 5 words", "Only Argentinians know what these mean", "Say this and they'll know you're not from here".
- Argentina footage is culture too, not only the city: asado, mate, Argentine football, tango, food, people together (user, 1/12/2026). City and landscape are the minority.
- Stock only for the piece being made (`stock.mjs`); every clip is checked to be Argentina, or generic enough not to mislead.
- Other sessions work in this checkout: no branch switch, stash, reset or clean.

// usage: node prepare.mjs [--n 24] [--ids tiktok:123,youtube:abc]   → data/media/<platform>-<id>/ and data/todo.json
//   Gets the radar's best finds ready to be read: for each one, and for 2 normal posts of the same account, a contact sheet
//   (frames at 0, 0.5, 1, 2, 3 s … to the end), the platform's own subtitles as a transcript when there are any, and the numbers.
//   At most 2 finds per account, so one account can't fill the list. The video itself is deleted once its frames are out.
//   Skips what already has a card in cards/. No paid service is used.
import {execFile} from 'node:child_process';
import {promisify} from 'node:util';
import fs from 'node:fs';
import path from 'node:path';
import {CARDS, DIR, controls, open, outliers, scored, RULES} from './lib.mjs';

const run = promisify(execFile), arg = k => { const i = process.argv.indexOf(k); return i < 0 ? null : process.argv[i + 1]; };
const COMP = new URL('../node_modules/@remotion/compositor-darwin-arm64/', import.meta.url).pathname;
const ff = (...a) => run(COMP + 'ffmpeg', a, {env: {...process.env, DYLD_LIBRARY_PATH: COMP}, maxBuffer: 16 << 20});
const SHEET = `import sys
from PIL import Image, ImageDraw
out, *files = sys.argv[1:]
W, H, N = 240, 426, 6
rows = -(-len(files) // N)
sheet = Image.new('RGB', (W * N, (H + 22) * rows), 'white'); d = ImageDraw.Draw(sheet)
for i, f in enumerate(files):
    im = Image.open(f).convert('RGB'); im.thumbnail((W, H))
    x, y = (i % N) * W, (i // N) * (H + 22)
    sheet.paste(im, (x + (W - im.width) // 2, y + 20)); d.text((x + 6, y + 4), f.rsplit('/', 1)[-1][:-4] + ' s', fill='black')
sheet.save(out, quality=82)`;

/** 'WEBVTT' → '0.0 text' lines, repeated lines dropped. */
export function vtt(text) {
  const out = []; let at = null;
  for (const l of text.split('\n')) {
    const m = /^(?:(\d+):)?(\d+):(\d+\.\d+) -->/.exec(l);
    if (m) at = (+m[1] || 0) * 3600 + +m[2] * 60 + +m[3];
    else if (at != null && l.trim()) { const t = l.replace(/<[^>]+>/g, '').trim(); if (t && out.at(-1)?.t !== t) out.push({at, t}); }
  }
  return out.map(o => `${o.at.toFixed(1)} ${o.t}`).join('\n');
}

export const key = p => `${p.platform}-${p.id}`;
const dirOf = p => path.join(DIR, 'media', key(p));
const ready = p => fs.existsSync(path.join(dirOf(p), 'sheet.jpg'));
/** Downloads many at once: yt-dlp takes ~20 s just to start on this Mac. */
async function download(list) {
  const want = list.filter(p => !ready(p));
  for (const p of want) fs.mkdirSync(dirOf(p), {recursive: true});
  for (const platform of new Set(want.map(p => p.platform))) {
    const urls = want.filter(p => p.platform === platform && !fs.readdirSync(dirOf(p)).some(f => VIDEO.test(f))).map(p => p.url);
    if (urls.length) await run('yt-dlp', ['--socket-timeout', '20', '--no-playlist', '--sleep-interval', '1', '--max-sleep-interval', '3', '-f', 'b[height<=720]/bv*[height<=720]+ba/b', ...(platform === 'tiktok' ? ['--write-subs', '--sub-langs', 'en.*,es.*,eng.*,spa.*', '--sub-format', 'vtt'] : []),
      '--ignore-errors', '-o', path.join(DIR, 'media', `${platform}-%(id)s`, 'v.%(ext)s'), ...urls], {timeout: 1_800_000, maxBuffer: 64 << 20}).catch(() => {}); // whatever came is used; the rest is reported below
  }
}
const VIDEO = /^v\.(mp4|webm|mkv|mov)$/;
async function media(p) {
  const dir = dirOf(p), done = path.join(dir, 'sheet.jpg');
  if (ready(p)) return dir;
  const files = fs.readdirSync(dir), video = files.find(f => VIDEO.test(f));
  if (!video) throw new Error('no video');
  const sub = files.filter(f => f.endsWith('.vtt')).sort()[0];
  if (sub) fs.writeFileSync(path.join(dir, 'transcript.txt'), vtt(fs.readFileSync(path.join(dir, sub), 'utf8')));
  const len = p.duration || 30, times = [0, 0.5, 1, 2, 3, 4.5, 6, 8];
  for (let i = 1; i <= 10; i++) times.push(8 + (len - 8.6) * i / 10);
  const frames = [];
  for (const t of [...new Set(times.filter(t => t >= 0 && t < len - 0.3).map(t => +t.toFixed(1)))].sort((a, b) => a - b)) {
    const f = path.join(dir, `${t}.jpg`);
    await ff('-y', '-loglevel', 'error', '-ss', String(t), '-i', path.join(dir, video), '-frames:v', '1', '-vf', 'scale=300:-2', f).catch(() => {});
    if (fs.existsSync(f)) frames.push(f);
  }
  if (!frames.length) throw new Error('no frames');
  await run('python3', ['-c', SHEET, done, ...frames]);
  fs.copyFileSync(frames[0], path.join(dir, 'cover.jpg'));
  for (const f of fs.readdirSync(dir)) if (!['sheet.jpg', 'cover.jpg', 'transcript.txt'].includes(f)) fs.rmSync(path.join(dir, f));
  return dir;
}

const facts = p => ({key: key(p), platform: p.platform, handle: p.handle, grp: p.grp, url: p.url, title: p.title, published: new Date(p.published * 1000).toISOString().slice(0, 10), duration: p.duration,
  x: +p.x.toFixed(1), baseViews: Math.round(p.baseViews), baseN: p.baseN, views: p.views, likes: p.likes, comments: p.comments, shares: p.shares, saves: p.saves, boost: p.boost,
  ratios: Object.fromEntries(Object.entries(p.r).filter(([, v]) => v != null).map(([k, v]) => [k, +v.toFixed(2)])), media: path.join(DIR, 'media', key(p))});

if (process.argv[1] === new URL(import.meta.url).pathname) {
  const db = open(), all = scored(db), ids = arg('--ids')?.split(','), n = +(arg('--n') ?? 24), perAccount = new Map();
  const pool = ids ? all.filter(p => ids.includes(`${p.platform}:${p.id}`))
    : outliers(db, RULES.analyse).filter(p => !p.photo && p.duration <= 180 && !p.boost && !fs.existsSync(CARDS + key(p) + '.json'));
  const todo = [], picked = [];
  for (const p of pool) {
    if (picked.length >= n) break;
    if (!ids && (perAccount.get(p.handle) ?? 0) >= 2) continue;
    perAccount.set(p.handle, (perAccount.get(p.handle) ?? 0) + 1);
    picked.push({p, cs: controls(all, p, 3)});
  }
  console.log(`bajando ${picked.length} posteos y sus normales…`);
  await download([...new Map(picked.flatMap(({p, cs}) => [p, ...cs]).map(p => [key(p), p])).values()]);
  for (const {p, cs} of picked) {
    try {
      await media(p);
      const ok = [];
      for (const c of cs) { if (ok.length >= 2) break; try { await media(c); ok.push(facts(c)); } catch {} }
      todo.push({...facts(p), controls: ok});
      console.log('✓', key(p), p.handle, p.x.toFixed(1) + 'x', `${ok.length} controles`);
    } catch (e) { console.log('✗', key(p), p.handle, String(e.message).split('\n').at(-1).slice(0, 120)); }
  }
  for (const d of fs.readdirSync(path.join(DIR, 'media'))) { const f = path.join(DIR, 'media', d); if (!fs.existsSync(path.join(f, 'sheet.jpg'))) fs.rmSync(f, {recursive: true, force: true}); }
  fs.writeFileSync(DIR + 'todo.json', JSON.stringify(todo, null, 1));
  console.log(`${todo.length} listos en data/todo.json`);
}

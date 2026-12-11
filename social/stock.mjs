// Stock clips from Pexels, fetched only when a reel needs them (free license, no credit needed). No library:
// search, pick, get — the clip lands in public/stock/<id>.mp4 for Remotion (staticFile('stock/<id>.mp4')).
//   node stock.mjs search <words...> [--n 12] [--sheet out.jpg]   vertical clips for the words; --sheet = thumbnails in a grid
//   node stock.mjs get <id...>                                     download those clips (≈1080×1920, no 4K) into public/stock/
//   node stock.mjs photos <words...> [--n 18] [--sheet out.jpg]  search photos (portrait), same list and grid
//   node stock.mjs photo <id...> [--h 1350]                                   a Pexels photo cropped to 1080×1920 → public/stock/photo-<id>.jpg
// Needs PEXELS_API_KEY in ../.env. Pexels API: 200 requests/hour, 20k/month.
import {execFile} from 'node:child_process';
import {promisify} from 'node:util';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const run = promisify(execFile);
const HERE = path.dirname(fileURLToPath(import.meta.url));
const PUBLIC = path.join(HERE, 'public/stock');

const KEY = fs.readFileSync(path.join(HERE, '../.env'), 'utf8').match(/^PEXELS_API_KEY=(.+)$/m)?.[1]?.trim();
if (!KEY) throw new Error('PEXELS_API_KEY missing in .env');
const api = async url => {
  const r = await fetch(`https://api.pexels.com/videos/${url}`, {headers: {Authorization: KEY}});
  if (!r.ok) throw new Error(`pexels ${r.status} ${await r.text()}`);
  return r.json();
};

// The vertical file closest to 1080 wide without going to 4K.
const pickFile = v => v.video_files.filter(f => f.file_type === 'video/mp4' && f.height > f.width && f.width >= 720 && f.width <= 1440)
  .sort((a, b) => Math.abs(a.width - 1080) - Math.abs(b.width - 1080))[0];

async function search(words, n, sheet) {
  const {videos = []} = await api(`search?${new URLSearchParams({query: words.join(' '), orientation: 'portrait', per_page: Math.max(n * 2, 15)})}`);
  const hits = videos.filter(v => v.duration >= 4 && pickFile(v)).slice(0, n);
  hits.forEach((v, i) => console.log(`${i + 1}. ${v.id}  ${v.duration}s  ${v.url.split('/').filter(Boolean).pop()}`));
  if (!sheet || !hits.length) return;
  // Contact sheet: each clip's poster, numbered like the list above.
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'pexels-sheet-'));
  const files = await Promise.all(hits.map(async (v, i) => {
    const f = path.join(tmp, `${i + 1}.jpg`);
    fs.writeFileSync(f, Buffer.from(await (await fetch(`${v.image.split('?')[0]}?auto=compress&w=240`)).arrayBuffer()));
    return f;
  }));
  await run('python3', ['-c', `import sys
from PIL import Image, ImageDraw
out, ims = sys.argv[1], [Image.open(p).convert('RGB') for p in sys.argv[2:]]
W, H, cols = 240, 427, 6
rows = (len(ims) + cols - 1) // cols
s = Image.new('RGB', (cols * (W + 8), rows * (H + 8)), 'white'); d = ImageDraw.Draw(s)
for k, im in enumerate(ims):
    im = im.resize((W, int(im.height * W / im.width)))
    x, y = (k % cols) * (W + 8), (k // cols) * (H + 8)
    s.paste(im.crop((0, 0, W, H)), (x, y)); d.rectangle((x, y, x + 44, y + 34), fill='black'); d.text((x + 8, y + 6), str(k + 1), fill='white', font_size=26)
s.save(out, quality=82)`, sheet, ...files]);
  fs.rmSync(tmp, {recursive: true, force: true});
  console.log('sheet:', sheet);
}

async function photos(words, n, sheet) {
  const r = await fetch(`https://api.pexels.com/v1/search?${new URLSearchParams({query: words.join(' '), orientation: 'portrait', per_page: n})}`, {headers: {Authorization: KEY}});
  if (!r.ok) throw new Error(`pexels ${r.status} ${await r.text()}`);
  const {photos: hits = []} = await r.json();
  hits.forEach((p, i) => console.log(`${i + 1}. ${p.id}  ${p.photographer}  ${p.url.split('/').filter(Boolean).pop()}  ${p.alt ?? ''}`));
  if (!sheet || !hits.length) return;
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'pexels-sheet-'));
  const files = await Promise.all(hits.map(async (p, i) => { const f = path.join(tmp, `${i + 1}.jpg`); fs.writeFileSync(f, Buffer.from(await (await fetch(`https://images.pexels.com/photos/${p.id}/pexels-photo-${p.id}.jpeg?auto=compress&fit=crop&w=240&h=300`)).arrayBuffer())); return f; }));
  await run('python3', ['-c', `import sys
from PIL import Image, ImageDraw
out, ims = sys.argv[1], [Image.open(p).convert('RGB').resize((240, 300)) for p in sys.argv[2:]]
s = Image.new('RGB', (6 * 248, (len(ims) + 5) // 6 * 308), 'white'); d = ImageDraw.Draw(s)
for k, im in enumerate(ims):
    x, y = (k % 6) * 248, (k // 6) * 308
    s.paste(im, (x, y)); d.rectangle((x, y, x + 44, y + 34), fill='black'); d.text((x + 8, y + 6), str(k + 1), fill='white', font_size=26)
s.save(out, quality=82)`, sheet, ...files]);
  fs.rmSync(tmp, {recursive: true, force: true});
  console.log('sheet:', sheet);
}

async function get(ids) {
  fs.mkdirSync(PUBLIC, {recursive: true});
  for (const id of ids) {
    const out = path.join(PUBLIC, `${id}.mp4`);
    if (fs.existsSync(out)) { console.log('have', id); continue; }
    const v = await api(`videos/${id}`), f = pickFile(v);
    if (!f) { console.log('no vertical file for', id); continue; }
    const res = await fetch(f.link);
    if (!res.ok) throw new Error(`download ${id}: ${res.status}`);
    fs.writeFileSync(out, Buffer.from(await res.arrayBuffer()));
    console.log('got', id, `${f.width}x${f.height}`, `${v.duration}s`, (fs.statSync(out).size / 1e6).toFixed(1) + 'MB');
  }
}

const args = process.argv.slice(3), opt = k => { const i = args.indexOf(k); return i < 0 ? undefined : args.splice(i, 2)[1]; };
const cmd = process.argv[2];
if (cmd === 'search') { const n = Number(opt('--n')) || 12, sheet = opt('--sheet'); await search(args, n, sheet); }
else if (cmd === 'photos') { const n = Number(opt('--n')) || 18, sheet = opt('--sheet'); await photos(args, n, sheet); }
else if (cmd === 'get') await get(args);
else if (cmd === 'photo') {
  fs.mkdirSync(PUBLIC, {recursive: true});
  const h = Number(opt('--h')) || 1920, tail = h === 1920 ? '' : `-${h}`;
  for (const id of args) {
    const r = await fetch(`https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=${h}&w=1080`);
    if (!r.ok) { console.log('no photo', id, r.status); continue; }
    fs.writeFileSync(path.join(PUBLIC, `photo-${id}${tail}.jpg`), Buffer.from(await r.arrayBuffer()));
    console.log('got photo', id);
  }
}
else console.log('usage: node stock.mjs search <words> [--n 12] [--sheet out.jpg] | get <id...>');

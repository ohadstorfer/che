// "Vibes de Argentina" (src/vibes):  node render-vibes.mjs <id> --sheet [out.jpg]   one still per shot, on one sheet (the preview for the user)
//                                    node render-vibes.mjs <id>                     the video → out/vibes/<id>.mp4 (only after the user's OK)
import {bundle} from '@remotion/bundler';
import {renderMedia, renderStill, selectComposition} from '@remotion/renderer';
import {execFileSync} from 'node:child_process';
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path';
import {VIBES} from './src/vibes/reels.mjs';
const [id, flag, out] = process.argv.slice(2), reel = VIBES.find(r => r.id === id);
if (!reel) throw new Error('usage: node render-vibes.mjs <id> [--sheet [out.jpg]]  ids: ' + VIBES.map(r => r.id).join(' '));
for (const x of reel.shots) if (!fs.existsSync(`public/stock/${x.clip}.mp4`)) throw new Error(`missing clip: node stock.mjs get ${x.clip}`);
// Only what this reel needs goes into the bundle, not all of public/ (it is gigabytes and the disk is nearly full).
const pub = fs.mkdtempSync(path.join(os.tmpdir(), 'vibes-public-')); fs.mkdirSync(pub + '/stock');
for (const x of reel.shots) { const to = `${pub}/stock/${x.clip}.mp4`; if (!fs.existsSync(to)) fs.linkSync(path.resolve(`public/stock/${x.clip}.mp4`), to); }
for (const rel of [reel.tail?.src, ...(reel.music ?? []).map(m => m.src), ...(reel.sfx ?? []).map(m => m.src)].filter(Boolean)) { fs.mkdirSync(path.dirname(`${pub}/${rel}`), {recursive: true}); fs.linkSync(path.resolve('public/' + rel), `${pub}/${rel}`); }
fs.mkdirSync(pub + '/fonts'); for (const f of fs.readdirSync('public/fonts')) fs.copyFileSync('public/fonts/' + f, pub + '/fonts/' + f);
const serveUrl = await bundle({entryPoint: path.resolve('src/index.ts'), publicDir: pub});
try {
  // SILENT=1 renders without our music (for posting with a sound picked in the app) → out/vibes/<id>-silent.mp4
  const silent = process.env.SILENT === '1';
  const composition = await selectComposition({serveUrl, id, inputProps: {reel: {...reel, silent}}});
  fs.mkdirSync('out/vibes/preview', {recursive: true});
  if (flag === '--sheet') {
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'vibes-sheet-')), pics = [];
    let at = 0, t = 0;
    for (const [i, x] of reel.shots.entries()) {
      const n = Math.round(x.s * 30), p = `${tmp}/${String(i).padStart(2, '0')}.jpg`;
      await renderStill({composition, serveUrl, frame: at + (n >> 1), output: p, imageFormat: 'jpeg', jpegQuality: 85, scale: 0.25});
      pics.push(`${p}|${i + 1}  ${(at / 30).toFixed(1)}s  (${x.s}s)|${x.ok ?? ''}`); at += n; t += x.s;
    }
    const sheet = out || `out/vibes/preview/${id}.jpg`;
    execFileSync('python3', ['-c', `import sys
from PIL import Image, ImageDraw, ImageFont
F = lambda n: ImageFont.truetype('/System/Library/Fonts/Supplemental/Arial.ttf', n)
out, rows = sys.argv[1], [a.split('|') for a in sys.argv[2:]]
W, H, C = 270, 480, 5
n = (len(rows) + C - 1) // C
s = Image.new('RGB', (C * (W + 12) + 12, n * (H + 62) + 12), '#F7EFE6'); d = ImageDraw.Draw(s)
for k, (p, a, b) in enumerate(rows):
    x, y = 12 + (k % C) * (W + 12), 12 + (k // C) * (H + 62)
    s.paste(Image.open(p).convert('RGB').resize((W, H)), (x, y)); d.text((x, y + H + 4), a, fill='#3A2A20', font=F(19)); d.text((x, y + H + 28), b, fill='#7A6556', font=F(16))
s.save(out, quality=88)`, sheet, ...pics]);
    fs.rmSync(tmp, {recursive: true, force: true});
    console.log('sheet', sheet, '·', t.toFixed(1) + ' s,', reel.shots.length, 'shots');
  } else {
    const file = `out/vibes/${id}${silent ? '-silent' : ''}.mp4`;
    await renderMedia({composition, serveUrl, codec: 'h264', inputProps: {reel: {...reel, silent}}, outputLocation: file});
    console.log('done', file);
  }
} finally { fs.rmSync(serveUrl, {recursive: true, force: true}); fs.rmSync(pub, {recursive: true, force: true}); }

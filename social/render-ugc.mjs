// UGC reels:  node render-ugc.mjs <id>                    the video → out/ugc/<id>.mp4 (only after the user's OK)
//             (list reels also get out/ugc/<id>-follow.mp4, the "Follow for more" close for every network but Instagram)
//             node render-ugc.mjs <id> --sheet [out.jpg]  list reels (src/ugc/list-reels.mjs): one still per beat on one sheet → out/ugc/preview/<id>.jpg
import {bundle} from '@remotion/bundler';
import {renderMedia, selectComposition, renderStill} from '@remotion/renderer';
import {execFileSync} from 'node:child_process';
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path';
const [id, flag, out] = process.argv.slice(2);

if (flag === '--sheet') {
  const {LISTS} = await import('./src/ugc/list-reels.mjs');
  const reel = LISTS.find(r => r.id === id);
  if (!reel) throw new Error('not a list reel: ' + id);
  // Only what this reel needs goes into the bundle (public/ is gigabytes and the disk is nearly full).
  const beats = [reel.hook, ...reel.points];
  const need = beats.flatMap(b => [b.stock && `stock/${b.stock}.mp4`, b.photo, b.cut && `ugc/cut/${b.cut}`, b.girl]).filter(Boolean);
  const pub = fs.mkdtempSync(path.join(os.tmpdir(), 'ugc-public-'));
  for (const f of [...new Set(need)]) {
    if (!fs.existsSync(`public/${f}`)) throw new Error('missing public/' + f);
    fs.mkdirSync(path.dirname(`${pub}/${f}`), {recursive: true});
    if (fs.statSync(`public/${f}`).isDirectory()) { fs.mkdirSync(`${pub}/${f}`); for (const x of fs.readdirSync(`public/${f}`)) fs.linkSync(path.resolve(`public/${f}/${x}`), `${pub}/${f}/${x}`); }
    else fs.linkSync(path.resolve(`public/${f}`), `${pub}/${f}`);
  }
  fs.mkdirSync(pub + '/fonts'); for (const f of fs.readdirSync('public/fonts')) fs.linkSync(path.resolve('public/fonts/' + f), pub + '/fonts/' + f);
  const serveUrl = await bundle({entryPoint: path.resolve('src/index.ts'), publicDir: pub});
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'ugc-sheet-'));
  try {
    const composition = await selectComposition({serveUrl, id});
    const pics = []; let at = 0;
    const names = ['hook', ...reel.points.map((_, i) => `point ${i + 1}`)];
    for (const [i, b] of beats.entries()) {
      const n = Math.round(b.seconds * 30), p = `${tmp}/${i}.jpg`;
      await renderStill({composition, serveUrl, frame: at + Math.round(n * 0.6), output: p, imageFormat: 'jpeg', jpegQuality: 85, scale: 0.4});
      pics.push(`${p}|${names[i]}  ${(at / 30).toFixed(1)}s (${b.seconds}s)|${b.stock ? 'stock ' + b.stock : b.photo}`); at += n;
    }
    const p = `${tmp}/close.jpg`, q = `${tmp}/close-follow.jpg`;
    await renderStill({composition, serveUrl, frame: composition.durationInFrames - 20, output: p, imageFormat: 'jpeg', jpegQuality: 85, scale: 0.4});
    pics.push(`${p}|close Instagram  ${(at / 30).toFixed(1)}s (2.6s)|stock ${reel.points.at(-1).stock}`);
    const followComp = await selectComposition({serveUrl, id, inputProps: {reel, follow: true}});
    await renderStill({composition: followComp, serveUrl, frame: composition.durationInFrames - 20, output: q, imageFormat: 'jpeg', jpegQuality: 85, scale: 0.4, inputProps: {reel, follow: true}});
    pics.push(`${q}|close other networks|TikTok, FB, YouTube, X`);
    const sheet = out || `out/ugc/preview/${id}.jpg`; fs.mkdirSync(path.dirname(sheet), {recursive: true});
    execFileSync('python3', ['-c', `import sys
from PIL import Image, ImageDraw, ImageFont
F = lambda n: ImageFont.truetype('/System/Library/Fonts/Supplemental/Arial.ttf', n)
out, title, rows = sys.argv[1], sys.argv[2], [a.split('|') for a in sys.argv[3:]]
W, H = 360, 640
s = Image.new('RGB', (len(rows) * (W + 12) + 12, H + 110), '#F7EFE6'); d = ImageDraw.Draw(s)
d.text((12, 10), title, fill='#3A2A20', font=F(24))
for k, (p, a, b) in enumerate(rows):
    x, y = 12 + k * (W + 12), 46
    s.paste(Image.open(p).convert('RGB').resize((W, H)), (x, y)); d.text((x, y + H + 6), a, fill='#3A2A20', font=F(19)); d.text((x, y + H + 30), b, fill='#7A6556', font=F(16))
s.save(out, quality=88)`, sheet, `${id}  ·  line: ${reel.line}  ·  ${(composition.durationInFrames / 30).toFixed(1)} s`, ...pics]);
    console.log('sheet', sheet);
  } finally { fs.rmSync(tmp, {recursive: true, force: true}); fs.rmSync(serveUrl, {recursive: true, force: true}); fs.rmSync(pub, {recursive: true, force: true}); }
} else {
  // List reels bundle only their own files (public/ is gigabytes: a full copy per render filled the disk on 2026-12-02).
  const {LISTS: L} = await import('./src/ugc/list-reels.mjs');
  const lr = L.find(r => r.id === id);
  let pub = path.resolve('public');
  if (lr) {
    const need = [lr.hook, ...lr.points].flatMap(b => [b.stock && `stock/${b.stock}.mp4`, b.photo, b.cut && `ugc/cut/${b.cut}`, b.girl]).filter(Boolean);
    pub = fs.mkdtempSync(path.join(os.tmpdir(), 'ugc-public-'));
    for (const f of [...new Set(need)]) {
      fs.mkdirSync(path.dirname(`${pub}/${f}`), {recursive: true});
      if (fs.statSync(`public/${f}`).isDirectory()) { fs.mkdirSync(`${pub}/${f}`); for (const x of fs.readdirSync(`public/${f}`)) fs.linkSync(path.resolve(`public/${f}/${x}`), `${pub}/${f}/${x}`); }
      else fs.linkSync(path.resolve(`public/${f}`), `${pub}/${f}`);
    }
    fs.mkdirSync(pub + '/fonts'); for (const f of fs.readdirSync('public/fonts')) fs.linkSync(path.resolve('public/fonts/' + f), pub + '/fonts/' + f);
  }
  const serveUrl = await bundle({entryPoint: path.resolve('src/index.ts'), publicDir: pub});
  try {
  const composition = await selectComposition({serveUrl, id});
  for (const f of [60, 200, 260]) await renderStill({composition, serveUrl, output: `out/ugc/${id}-f${f}.png`, frame: f});
  await renderMedia({composition, serveUrl, codec: 'h264', outputLocation: `out/ugc/${id}.mp4`});
  // List reels: a second file with the "Follow for more" close, for every network but Instagram.
  const {LISTS} = await import('./src/ugc/list-reels.mjs');
  const reel = LISTS.find(r => r.id === id);
  if (reel) {
    const followComp = await selectComposition({serveUrl, id, inputProps: {reel, follow: true}});
    await renderMedia({composition: followComp, serveUrl, codec: 'h264', outputLocation: `out/ugc/${id}-follow.mp4`, inputProps: {reel, follow: true}});
  }
  } finally {
    fs.rmSync(serveUrl, {recursive: true, force: true});
    if (lr) fs.rmSync(pub, {recursive: true, force: true});
  }
  console.log('done');
}

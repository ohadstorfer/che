// Value carousels (src/carousel-value):  node render-value.mjs <id> --sheet   every slide at low scale on one sheet → out/carousels-value/preview/<id>.jpg
//                                        node render-value.mjs <id>           the PNGs → out/carousels-value/<id>/01.png… (only after the user's OK)
import {bundle} from '@remotion/bundler';
import {renderStill, selectComposition} from '@remotion/renderer';
import {execFileSync} from 'node:child_process';
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import {fileURLToPath} from 'node:url';
import {VALUE_CAROUSELS} from './src/carousel-value/carousels.mjs';
process.chdir(path.dirname(fileURLToPath(import.meta.url)));
const [id, flag] = process.argv.slice(2), carousel = VALUE_CAROUSELS.find(c => c.id === id);
if (!carousel || (flag && flag !== '--sheet')) throw new Error('usage: node render-value.mjs <id> [--sheet]  ids: ' + VALUE_CAROUSELS.map(c => c.id).join(' '));
for (const s of carousel.slides) if (!fs.existsSync(`public/stock/photo-${s.photo}-1350.jpg`)) throw new Error(`missing photo: node stock.mjs photo ${s.photo} --h 1350`);
// Only this carousel's photos go into the bundle, not all of public/ (gigabytes, and the disk is nearly full).
const tmpDir = k => fs.mkdtempSync(path.join(os.tmpdir(), `value-${k}-`)), pub = tmpDir('public'), tmp = tmpDir('slides');
let serveUrl;
try {
  fs.mkdirSync(pub + '/stock');
  for (const p of new Set(carousel.slides.map(s => s.photo))) fs.copyFileSync(`public/stock/photo-${p}-1350.jpg`, `${pub}/stock/photo-${p}-1350.jpg`);
  fs.cpSync('public/fonts', pub + '/fonts', {recursive: true});
  serveUrl = await bundle({entryPoint: path.resolve('src/carousel-value/entry.ts'), publicDir: pub});
  const sheet = flag === '--sheet', dir = sheet ? tmp : `out/carousels-value/${id}`, rows = [];
  fs.mkdirSync(dir, {recursive: true});
  const all = carousel.slides.length + 1; // + the CTA slide
  for (let n = 0; n < all; n++) {
    const inputProps = {carousel, n}, name = String(n + 1).padStart(2, '0');
    const composition = await selectComposition({serveUrl, id: 'value', inputProps});
    const output = `${dir}/${name}.${sheet ? 'jpg' : 'png'}`;
    await renderStill({composition, serveUrl, inputProps, output, ...(sheet ? {imageFormat: 'jpeg', jpegQuality: 88, scale: 0.4} : {imageFormat: 'png'})});
    const s = carousel.slides[Math.min(n, all - 2)];
    rows.push(`${output}|${n + 1}  ${n === 0 ? 'cover' : n === all - 1 ? 'CTA' : ''}  foto ${s.photo}|${s.ok}`);
  }
  if (sheet) {
    fs.mkdirSync('out/carousels-value/preview', {recursive: true});
    const out = `out/carousels-value/preview/${id}.jpg`;
    execFileSync('python3', ['-c', `import sys, textwrap
from PIL import Image, ImageDraw, ImageFont
F = lambda n: ImageFont.truetype('/System/Library/Fonts/Supplemental/Arial.ttf', n)
out, rows = sys.argv[1], [a.split('|') for a in sys.argv[2:]]
W, H, C = 432, 540, 4
n = (len(rows) + C - 1) // C
s = Image.new('RGB', (C * (W + 14) + 14, n * (H + 82) + 14), '#F7EFE6'); d = ImageDraw.Draw(s)
for k, (p, a, b) in enumerate(rows):
    x, y = 14 + (k % C) * (W + 14), 14 + (k // C) * (H + 82)
    s.paste(Image.open(p).convert('RGB').resize((W, H)), (x, y)); d.text((x, y + H + 5), a, fill='#3A2A20', font=F(19)); d.text((x, y + H + 30), textwrap.fill(b, 52), fill='#7A6556', font=F(16))
s.save(out, quality=88)`, out, ...rows]);
    console.log('sheet', out);
  } else console.log('done', dir, all, 'slides');
} finally { for (const d of [serveUrl, pub, tmp]) if (d) fs.rmSync(d, {recursive: true, force: true}); }

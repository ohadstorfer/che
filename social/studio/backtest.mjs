// Does a judge (an agent looking at openings) know a hit when it sees one? node backtest.mjs make [80] → data/backtest/NN.jpg: pairs of the same
// account, one at 8x or more and one normal, sides at random; the key stays in data/backtest-key.json (never give it to the judge).
// node backtest.mjs score <answers.json> → how often it picked the hit ({"1": "A", …}); 50% is a coin.
import {execFile} from 'node:child_process';
import {promisify} from 'node:util';
import fs from 'node:fs';
import {DIR, controls, damped, open, scored} from './lib.mjs';

const run = promisify(execFile), key = p => `${p.platform}-${p.id}`, cover = p => `${DIR}covers/${key(p)}.jpg`;
const SHEET = `import sys
from PIL import Image, ImageDraw
out, *a = sys.argv[1:]
W, H = 300, 534
n = len(a) // 3; N = 2
rows = -(-n // N)
s = Image.new('RGB', ((W * 2 + 30) * N, (H + 26) * rows), 'white'); d = ImageDraw.Draw(s)
for i in range(n):
    num, l, r = a[i * 3:i * 3 + 3]
    x0, y = (i % N) * (W * 2 + 30), (i // N) * (H + 26)
    for j, f in enumerate((l, r)):
        im = Image.open(f).convert('RGB'); im.thumbnail((W - 6, H)); s.paste(im, (x0 + j * W, y + 24))
        d.text((x0 + j * W + 6, y + 6), 'pair ' + num + ' ' + 'AB'[j], fill='black')
s.save(out, quality=80)`;
if (process.argv[2] === 'make') {
  const all = scored(open()), n = +(process.argv[3] ?? 80), per = new Map(), pairs = [], used = new Set();
  for (const p of all.filter(p => p.x >= 8 && p.views >= 20_000 && !p.boost && !p.early && fs.existsSync(cover(p))).sort((a, b) => damped(b) - damped(a))) {
    const c = controls(all, p, 4).find(o => fs.existsSync(cover(o)) && !used.has(key(o))), // a normal post seen twice would give the answer away
      k = p.platform + p.handle;
    if (!c || (per.get(k) ?? 0) >= 2 || pairs.length >= n) continue;
    per.set(k, (per.get(k) ?? 0) + 1); used.add(key(c));
    // the side comes from the id's digits, so the same data gives the same test
    pairs.push({hit: [...key(p)].reduce((s, ch) => s * 31 + ch.charCodeAt(0) >>> 0, 7) % 2 ? 'A' : 'B', p, c});
  }
  const dir = DIR + 'backtest/'; fs.rmSync(dir, {recursive: true, force: true}); fs.mkdirSync(dir, {recursive: true});
  const texts = {}, keys = {};
  pairs.forEach(({hit, p, c}, i) => { const [a, b] = hit === 'A' ? [p, c] : [c, p]; texts[i + 1] = {A: a.title.slice(0, 160), B: b.title.slice(0, 160)}; keys[i + 1] = {hit, key: key(p), x: p.x, handle: p.handle}; });
  for (let i = 0; i < pairs.length; i += 4) await run('python3', ['-c', SHEET, `${dir}${String(i / 4 + 1).padStart(2, '0')}.jpg`, ...pairs.slice(i, i + 4).flatMap(({hit, p, c}, j) => [String(i + j + 1), ...(hit === 'A' ? [cover(p), cover(c)] : [cover(c), cover(p)])])]);
  fs.writeFileSync(dir + 'texts.json', JSON.stringify(texts, null, 1)); fs.writeFileSync(DIR + 'backtest-key.json', JSON.stringify(keys, null, 1));
  console.log(`${pairs.length} pares, ${new Set(pairs.map(x => x.p.handle)).size} cuentas`);
} else if (process.argv[2] === 'score') {
  const keys = JSON.parse(fs.readFileSync(DIR + 'backtest-key.json', 'utf8')), ans = JSON.parse(fs.readFileSync(process.argv[3], 'utf8'));
  const got = Object.entries(ans).filter(([i, v]) => keys[i] && /^[AB]/.test(v)), ok = got.filter(([i, v]) => keys[i].hit === v[0]).length, p = ok / got.length, e = 1.96 * Math.sqrt(p * (1 - p) / got.length);
  console.log(`${ok} de ${got.length}: ${(p * 100).toFixed(0)}% (entre ${((p - e) * 100).toFixed(0)}% y ${((p + e) * 100).toFixed(0)}%)`);
} else console.log('usage: node backtest.mjs make [n] | score <answers.json>');

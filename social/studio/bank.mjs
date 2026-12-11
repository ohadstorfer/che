// The hook bank: node bank.mjs prepare   → data/montage/NN.jpg + NN.json, the opening pictures not read yet, 20 per sheet (agents read them, see HOOKS.md)
//                node bank.mjs           → checks bank/*.json and prints the openings that repeat
import {execFile} from 'node:child_process';
import {promisify} from 'node:util';
import fs from 'node:fs';
import {formatNames} from './cards.mjs';
import {DIR, RULES, damped, median, open, scored} from './lib.mjs';

const run = promisify(execFile), BANK = new URL('./bank/', import.meta.url).pathname;
export const TYPES = ['pregunta', 'curiosidad', 'identidad', 'error', 'contra', 'prueba', 'resultado', 'escena', 'lista', 'desafio', 'comparacion', 'prohibido'];
export const load = () => fs.readdirSync(BANK).filter(f => f.endsWith('.json')).flatMap(f => JSON.parse(fs.readFileSync(BANK + f, 'utf8')));
const keyOf = p => `${p.platform}-${p.id}`;
const SHEET = `import sys
from PIL import Image, ImageDraw
out, *files = sys.argv[1:]
W, H, N = 300, 534, 5
rows = -(-len(files) // N)
s = Image.new('RGB', (W * N, (H + 24) * rows), 'white'); d = ImageDraw.Draw(s)
for i, f in enumerate(files):
    im = Image.open(f).convert('RGB'); im.thumbnail((W - 6, H))
    x, y = (i % N) * W, (i // N) * (H + 24)
    s.paste(im, (x + (W - im.width) // 2, y + 22)); d.text((x + 6, y + 5), '#' + str(i + 1), fill='black')
s.save(out, quality=80)`;

/** Finds worth reading: mature, over the cut, with their opening picture; at most `per` per account so one account can't fill the bank. */
export function finds(posts, per = 8) {
  const n = new Map();
  return posts.filter(p => p.x >= RULES.collect && p.views >= RULES.minViews && !p.boost && fs.existsSync(`${DIR}covers/${keyOf(p)}.jpg`)).sort((a, b) => damped(b) - damped(a))
    .filter(p => { const k = p.platform + p.handle, c = (n.get(k) ?? 0) + 1; n.set(k, c); return c <= per; });
}
/** The bank with each hook's numbers of today, and the patterns that repeat: how many accounts, and the median multiple. */
export function bank(posts = scored(open()), list = load()) {
  const by = new Map(posts.map(p => [keyOf(p), p]));
  const hooks = list.filter(h => h.patron && by.has(h.key)).map(h => { const p = by.get(h.key); return {...h, x: p.x, handle: p.handle, grp: p.grp, views: p.views, url: p.url, title: p.title, published: p.published, r: p.r}; });
  const names = formatNames(), g = new Map(); for (const h of hooks) g.set(h.slug, [...(g.get(h.slug) ?? []), h]);
  return {hooks: hooks.sort((a, b) => b.x - a.x), patrones: [...g].map(([slug, v]) => ({slug, patron: names[slug]?.jugada ?? v.sort((a, b) => b.x - a.x)[0].patron, n: v.length, cuentas: new Set(v.map(h => h.handle)).size, x: median(v.map(h => h.x)), grupos: [...new Set(v.map(h => h.grp))], hooks: v.sort((a, b) => b.x - a.x)})).sort((a, b) => b.cuentas - a.cuentas || b.x - a.x)};
}
if (process.argv[1] === new URL(import.meta.url).pathname) {
  if (process.argv[2] === 'prepare') {
    const done = new Set(load().map(h => h.key)), todo = finds(scored(open())).filter(p => !done.has(keyOf(p))).slice(0, +(process.argv[3] ?? 400)), dir = DIR + 'montage/';
    fs.rmSync(dir, {recursive: true, force: true}); fs.mkdirSync(dir, {recursive: true});
    for (let i = 0; i < todo.length; i += 20) {
      const part = todo.slice(i, i + 20), n = String(i / 20 + 1).padStart(2, '0');
      await run('python3', ['-c', SHEET, `${dir}${n}.jpg`, ...part.map(p => `${DIR}covers/${keyOf(p)}.jpg`)]);
      fs.writeFileSync(`${dir}${n}.json`, JSON.stringify(part.map((p, j) => ({n: j + 1, key: keyOf(p), cuenta: p.handle, grupo: p.grp, x: +p.x.toFixed(1), vistas: p.views, s: p.duration, titulo: p.title.slice(0, 220)})), null, 1));
    }
    console.log(`${todo.length} aperturas en ${Math.ceil(todo.length / 20)} hojas`);
  } else {
    const l = load(), bad = l.filter(h => !h.key || (h.patron && (!TYPES.includes(h.tipo) || !/^[a-z0-9-]+$/.test(h.slug ?? ''))));
    console.log(`${l.length} leídos, ${l.filter(h => h.patron).length} con hook, ${bad.length} con problemas`, bad.slice(0, 3));
    for (const p of bank().patrones.filter(p => p.cuentas >= 2).slice(0, 40)) console.log(p.cuentas, 'cuentas', p.x.toFixed(0) + 'x', p.slug, '—', p.patron);
  }
}

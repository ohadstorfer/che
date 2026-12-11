// usage: node broll.mjs   → data/broll.json + data/broll/<id>.jpg + data/broll-NN.jpg (contact sheets): free vertical Pexels clips about Argentina,
// found by the searches below. Only pictures are kept here; a clip is downloaded when a reel needs it (cd .. && node stock.mjs get <id>).
// What each clip really shows is written by agents in broll.json (next to this file; node broll.mjs merge joins data/broll-*.json) after LOOKING at the sheets: a search for "asado" also brings Uruguay and Mexico.
// Pexels licence: free, no credit needed; never as if the people in it recommended us or were what the text mocks.
import {execFile} from 'node:child_process';
import {promisify} from 'node:util';
import fs from 'node:fs';
import {DIR, env} from './lib.mjs';

const Q = ['buenos aires', 'buenos aires street', 'buenos aires night', 'obelisco buenos aires', 'la boca caminito', 'san telmo', 'palermo buenos aires', 'puerto madero', 'argentina flag', 'argentina', 'argentina city', 'argentina people', 'argentina football fans', 'argentina jersey', 'soccer stadium argentina', 'argentina celebration',
  'yerba mate', 'drinking mate', 'asado', 'parrilla grill meat', 'choripan', 'empanadas', 'milanesa', 'dulce de leche', 'alfajor', 'medialunas croissant cafe', 'ice cream shop', 'pizza cheese pull', 'wine pouring malbec', 'gnocchi', 'tango', 'tango couple', 'gaucho', 'horses argentina', 'patagonia', 'bariloche', 'ushuaia', 'glacier perito moreno', 'iguazu falls', 'mendoza', 'salta jujuy', 'cordoba argentina', 'mar del plata beach', 'crowded beach umbrellas', 'capybara', 'penguins patagonia',
  'colectivo bus', 'subway train people', 'dog walker', 'kiosk', 'bakery pastries', 'old cafe', 'balcony city night', 'apartment building windows', 'street dogs', 'jacaranda', 'fireworks family', 'summer christmas', 'family dinner long table', 'people kissing cheek greeting', 'friends laughing dinner', 'grandmother cooking', 'old man cafe', 'phone voice message', 'airport arrival', 'plane window city', 'suitcase packing', 'texting couch night', 'couple cooking', 'siesta empty street', 'clock night', 'bidet', 'guitar campfire', 'street market', 'protest pots', 'rain city street', 'taxi driver', 'hand gesture talking'];
if (process.argv[2] === 'merge') {
  const raw = new Map(JSON.parse(fs.readFileSync(DIR + 'broll.json', 'utf8')).map(v => [String(v.id), v])), out = {};
  for (const f of fs.readdirSync(DIR).filter(f => /^broll-[a-z]+\.json$/.test(f))) for (const [id, n] of Object.entries(JSON.parse(fs.readFileSync(DIR + f, 'utf8')))) if (raw.has(id) && n.arg !== 'no') out[id] = {...n, s: raw.get(id).s, autor: raw.get(id).autor, url: raw.get(id).url};
  fs.writeFileSync(new URL('./broll.json', import.meta.url), JSON.stringify(out, null, 1));
  console.log(`${Object.keys(out).length} clips, ${Object.values(out).filter(n => n.arg === 'si').length} de Argentina`); process.exit();
}
const KEY = env('PEXELS_API_KEY'), run = promisify(execFile), found = new Map(), dir = DIR + 'broll/';
fs.mkdirSync(dir, {recursive: true});
for (const q of Q) {
  const r = await fetch('https://api.pexels.com/videos/search?' + new URLSearchParams({query: q, orientation: 'portrait', per_page: 12}), {headers: {Authorization: KEY}});
  if (!r.ok) { console.log('✗', q, r.status); continue; }
  for (const v of (await r.json()).videos) if (v.duration >= 4 && !found.has(v.id)) found.set(v.id, {id: v.id, busqueda: q, s: v.duration, nombre: v.url.split('/video/')[1]?.replace(/-\d+\/$/, '').replaceAll('-', ' '), autor: v.user?.name, url: v.url, img: v.image});
}
for (const v of found.values()) {
  const f = `${dir}${v.id}.jpg`; if (fs.existsSync(f)) continue;
  const r = await fetch(v.img.split('?')[0] + '?auto=compress&cs=tinysrgb&fit=crop&w=240&h=426', {signal: AbortSignal.timeout(15_000)}).catch(() => null);
  if (r?.ok) fs.writeFileSync(f, Buffer.from(await r.arrayBuffer()));
}
const list = [...found.values()].filter(v => fs.existsSync(`${dir}${v.id}.jpg`)).map(({img, ...v}) => v);
fs.writeFileSync(DIR + 'broll.json', JSON.stringify(list, null, 1));
const SHEET = `import sys
from PIL import Image, ImageDraw
out, *files = sys.argv[1:]
W, H, N = 150, 266, 10
s = Image.new('RGB', (W * N, (H + 16) * (-(-len(files) // N))), 'white'); d = ImageDraw.Draw(s)
for i, f in enumerate(files):
    im = Image.open(f).convert('RGB'); im.thumbnail((W - 4, H)); x, y = (i % N) * W, (i // N) * (H + 16)
    s.paste(im, (x + 2, y + 14)); d.text((x + 3, y + 1), f.rsplit('/', 1)[-1][:-4], fill='black')
s.save(out, quality=82)`;
for (let i = 0; i < list.length; i += 60) await run('python3', ['-c', SHEET, `${DIR}broll-${String(i / 60 + 1).padStart(2, '0')}.jpg`, ...list.slice(i, i + 60).map(v => `${dir}${v.id}.jpg`)]);
console.log(`${list.length} clips, ${Math.ceil(list.length / 60)} hojas`);

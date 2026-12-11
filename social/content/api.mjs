// The content inventory's routes inside the library's server: /contenido (page) and /contenido/api/*.
// It reads, and writes only registry.json (marks and notes). It can't post, queue, unqueue or delete anything.
import fs from 'node:fs';
import {execFile} from 'node:child_process';
import {STATUSES, REGISTRY, inventory, registry, resolve} from './inventory.mjs';
import {refresh} from './sources.mjs';
import {manualPlan} from './manual.mjs';

const json = (res, code, d) => { res.writeHead(code, {'content-type': 'application/json'}); res.end(JSON.stringify(d)); };
const TYPE = {mp4: 'video/mp4', mov: 'video/quicktime', png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg'};
let reading = null;

export async function handle(req, res, url, body) {
  const p = url.pathname;
  if (p === '/contenido') { res.writeHead(200, {'content-type': 'text/html; charset=utf-8'}); return res.end(fs.readFileSync(new URL('./contenido.html', import.meta.url))); }
  if (p === '/contenido/api/list') { const inv = await inventory(); return json(res, 200, {...inv, manual: manualPlan(inv)}); }
  if (req.method === 'POST' && p === '/contenido/api/refresh') { await (reading ??= refresh().finally(() => { reading = null; })); return json(res, 200, {ok: true}); }
  if (req.method === 'POST' && p === '/contenido/api/mark') {
    // Only from the page itself: another site can't send JSON here without the browser asking first.
    if (!String(req.headers['content-type']).startsWith('application/json')) return json(res, 400, {error: 'json'});
    const {id, status, note, post} = await body(req);
    if (!(await inventory()).pieces.some(x => x.id === id)) return json(res, 400, {error: 'no existe esa pieza'});
    const reg = registry(), r = (reg.pieces ??= {})[id] ??= {};
    if (status !== undefined) { if (status === null) { delete r.status; delete r.unknown; } else if (['approved', 'rejected', 'rendered'].includes(status) && STATUSES.includes(status)) { r.status = status; delete r.unknown; } else return json(res, 400, {error: 'estado'}); }
    if (note !== undefined) r.note = String(note).slice(0, 600);
    if (post) {
      if (!['instagram', 'tiktok', 'facebook', 'youtube', 'x'].includes(post.net)) return json(res, 400, {error: 'red'});
      const at = post.at ? new Date(post.at + 'T12:00:00-03:00') : null;
      if (at && isNaN(at)) return json(res, 400, {error: 'fecha'});
      const link = /^https:\/\//.test(post.link ?? '') ? post.link.slice(0, 300) : undefined;
      (r.posts ??= []).push({net: post.net, at: at ? at.toISOString() : null, link, by: 'marcado por vos'}); delete r.unknown;
    }
    r.changed = new Date().toISOString();
    fs.writeFileSync(REGISTRY, JSON.stringify(reg, null, 1) + '\n');
    return json(res, 200, {ok: true});
  }
  if (req.method === 'POST' && p === '/contenido/api/reveal') {
    // Shows one of our media files selected in Finder (open -R). Same JSON-only rule as mark; resolve() keeps it inside our folders.
    if (!String(req.headers['content-type']).startsWith('application/json')) return json(res, 400, {error: 'json'});
    const {place, rel} = await body(req), f = resolve(place, rel ?? '');
    if (!f) return json(res, 404, {error: 'no está en esta Mac'});
    execFile('open', ['-R', f]);
    return json(res, 200, {ok: true});
  }
  if (p === '/contenido/media') {
    const f = resolve(url.searchParams.get('place'), url.searchParams.get('rel') ?? '');
    if (!f) return json(res, 404, {error: 'not found'});
    const size = fs.statSync(f).size, type = TYPE[f.split('.').pop().toLowerCase()], range = /bytes=(\d*)-(\d*)/.exec(req.headers.range || '');
    const [a, b] = range ? [+range[1] || 0, range[2] ? Math.min(+range[2], size - 1) : size - 1] : [0, size - 1];
    res.writeHead(range ? 206 : 200, {'content-type': type, 'accept-ranges': 'bytes', 'content-length': b - a + 1, ...(range && {'content-range': `bytes ${a}-${b}/${size}`})});
    return fs.createReadStream(f, {start: a, end: b}).pipe(res);
  }
  json(res, 404, {error: 'not found'});
}

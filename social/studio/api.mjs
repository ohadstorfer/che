// Posta Studio's routes, inside the library's server (social/library-server.mjs): /studio, /studio/api/*, /studio/media/*.
import {spawn} from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import {DIR, RULES, env, median, open, outliers, rising, scored} from './lib.mjs';
import {bank} from './bank.mjs';
import * as ideas from './ideas.mjs';
import * as pancho from './pancho.mjs';
import {formats, load} from './cards.mjs';
import {key} from './prepare.mjs';

const here = p => new URL(p, import.meta.url).pathname;
const job = {running: false, what: '', log: []};
function start(what, argv) {
  if (job.running) return false;
  Object.assign(job, {running: true, what, log: []});
  const c = spawn(process.execPath, ['--no-warnings', ...argv], {cwd: here('.')});
  const add = d => job.log.push(...String(d).split('\n').filter(Boolean));
  c.stdout.on('data', add); c.stderr.on('data', add);
  c.on('close', code => { job.running = false; if (code) job.log.push('terminó con error ' + code); });
  return true;
}
const JOBS = {own: ['collect.mjs', 'own'], radar: ['collect.mjs', 'radar', '--stale'], discover: ['discover.mjs'], signals: ['signals.mjs'], bank: ['bank.mjs', 'prepare'], prepare: ['prepare.mjs', '--n', '24']};
const read = f => fs.existsSync(DIR + f) ? JSON.parse(fs.readFileSync(DIR + f, 'utf8')) : null;
const coverOf = k => fs.existsSync(path.join(DIR, 'media', k, 'cover.jpg')) ? `/studio/media/${k}/cover.jpg` : fs.existsSync(path.join(DIR, 'covers', k + '.jpg')) ? `/studio/covers/${k}.jpg` : null;
const thin = p => ({key: key(p), platform: p.platform, handle: p.handle, grp: p.grp, url: p.url, title: p.title, published: p.published, duration: p.duration, photo: p.photo, views: p.views, likes: p.likes, comments: p.comments,
  shares: p.shares, saves: p.saves, reach: p.reach, avg_watch: p.avg_watch, kind: p.kind, item: p.item, x: p.x, baseViews: p.baseViews, baseN: p.baseN, r: p.r, boost: p.boost, early: p.early,
  sound: p.sound, perDay: p.perDay, medido: p.medido, cover: coverOf(key(p))});

function nuestros(db) {
  const list = scored(db, {own: true}), mature = list.filter(p => !p.early), kinds = [];
  for (const platform of ['tiktok', 'youtube', 'instagram', 'facebook', 'x']) {
    const groups = new Map();
    for (const p of mature.filter(p => p.platform === platform)) groups.set(p.kind ?? 'otros', [...(groups.get(p.kind ?? 'otros') ?? []), p]);
    for (const [kind, v] of groups) kinds.push({platform, kind, n: v.length, views: median(v.map(p => p.views)), x: median(v.map(p => p.x)), max: Math.max(...v.map(p => p.views ?? 0)), watch: median(v.map(p => p.avg_watch)),
      hold: median(v.map(p => p.avg_watch && p.duration ? p.avg_watch / p.duration : null)), shares: v.reduce((a, p) => a + (p.shares ?? 0), 0), saves: v.reduce((a, p) => a + (p.saves ?? 0), 0), comments: v.reduce((a, p) => a + (p.comments ?? 0), 0)});
  }
  return {kinds: kinds.sort((a, b) => b.views - a.views), posts: list.map(thin).sort((a, b) => (b.x ?? -1) - (a.x ?? -1)), channels: Object.fromEntries(['tiktok', 'youtube', 'instagram', 'facebook', 'x'].map(c => { const l = mature.filter(p => p.platform === c); return [c, {n: l.length, views: median(l.map(p => p.views)), watch: median(l.map(p => p.avg_watch)), shares: l.reduce((a, p) => a + (p.shares ?? 0), 0)}]; }))};
}
async function cola() {
  const r = await fetch('https://api.buffer.com', {method: 'POST', headers: {authorization: 'Bearer ' + env('BUFFER_KEY'), 'content-type': 'application/json'}, body: JSON.stringify({
    query: 'query($i:PostsInput!){posts(input:$i,first:100){edges{node{id dueAt channelService text}}}}', variables: {i: {organizationId: '6ad7dee2eccf2c87113899a3', filter: {status: ['scheduled']}}}})});
  const j = await r.json(); if (j.errors) throw new Error('Buffer: ' + j.errors[0].message);
  return j.data.posts.edges.map(e => e.node).sort((a, b) => a.dueAt.localeCompare(b.dueAt));
}
/** What to paste into Claude Code to make our version of a card. */
export const pedido = c => `Hagamos nuestra versión de un formato que está funcionando (Posta Studio, ficha social/studio/cards/${c.key}.json: leela primero).
Formato: ${c.formato.nombre}. ${c.formato.jugada}
Hook en pantalla: "${c.posta.hook_en}"
Valor: ${(c.posta.valor ?? []).join(' → ')}
CTA: ${c.posta.cta_en ?? '—'}
Se hace con: ${c.posta.se_hace_con ?? '—'}
Prueba: ${c.posta.prueba}
Copiá la estructura, nunca su texto, cara, sonido ni imágenes. Antes de generar nada pago (clips, voces), preguntame.`;

/** What to paste into Claude Code to make an idea. */
export const pedidoIdea = i => `Hagamos esta idea (Posta Studio, id ${i.id}, en social/studio/ideas/: leela entera primero).
${i.titulo}: ${i.en_una}
Hook: ${[i.hook.texto && `en pantalla "${i.hook.texto}"`, i.hook.dicho && `dice "${i.hook.dicho}"`, i.hook.visual].filter(Boolean).join(' · ')}
${(i.guion ?? []).map(g => `${g.t} s: ${g.que}${g.texto ? ` — "${g.texto}"` : ''}`).join('\n')}
Con: ${i.con}. Prueba: ${i.prueba.variable}; mirar ${i.prueba.numero}.
Verificar antes: ${(i.verificar ?? []).join('; ') || 'nada'}.
Copiá la estructura, nunca texto, cara, sonido ni imágenes ajenas. Antes de generar nada pago (clips, voces), preguntame.`;

/** What to paste into Claude Code to make an adaptation to Pancho. */
export const pedidoPancho = i => `Hagamos este ${i.es === 'carrusel' ? 'carrusel' : 'reel'} (Posta Studio, id ${i.id}, en social/studio/pancho/${i.archivo}.json: leelo entero primero; cómo se hace cada cosa está en social/studio/kit.json).
${i.nombre}: ${i.en_una}
Hook: "${i.hook.texto}" — ${i.hook.visual}
${(i.laminas ?? i.guion ?? []).map(g => `${g.n ? 'Lámina ' + g.n : g.t + ' s'}: ${g.que ?? ''} ${[g.pose, g.objeto, g.ugc && 'selfie ' + g.ugc, g.broll && 'Pexels ' + g.broll, g.app && 'app ' + g.app].filter(Boolean).map(x => `[${x}]`).join(' ')} ${g.texto ? `"${g.texto}"` : ''}`).join('\n')}
Con: ${i.kit.join(', ')}. Dibujos que faltan: ${i.nuevo.join('; ') || 'ninguno'}. Voz: ${pancho.kit().voz[i.voz]}.
Verificar antes: ${(i.verificar ?? []).join('; ') || 'nada'}. Prueba: ${i.prueba}
${i.archivo.startsWith('ugc') ? 'Las selfies están en social/studio/ugc.json (las recortadas van espejadas). Nadie dice que usó Posta.' : 'Sin actores ni personas hechas con IA.'} Antes de generar nada pago (voces, clips), preguntame.`;

const json = (res, code, d) => { res.writeHead(code, {'content-type': 'application/json'}); res.end(JSON.stringify(d)); };
/** Answers a /studio request; `body` is the parsed POST body reader of the server. */
export async function handle(req, res, url, body) {
  const p = url.pathname;
  if (p === '/studio' || p === '/studio/') { res.writeHead(200, {'content-type': 'text/html; charset=utf-8'}); return res.end(fs.readFileSync(here('studio.html'))); }
  if (/^\/studio\/(media|covers|broll|ugc)\//.test(p)) {
    const sub = p.split('/')[2], root = path.join(DIR, sub) + path.sep, file = path.join(root, decodeURIComponent(p.slice(9 + sub.length)));
    if (!file.startsWith(root) || !/\.(jpg|txt)$/.test(file) || !fs.existsSync(file)) return json(res, 404, {error: 'not found'});
    res.writeHead(200, {'content-type': file.endsWith('.jpg') ? 'image/jpeg' : 'text/plain; charset=utf-8', 'cache-control': 'max-age=3600'}); return fs.createReadStream(file).pipe(res);
  }
  if (p.startsWith('/studio/draw/')) {
    const file = pancho.drawing(decodeURIComponent(p.slice(13)));
    if (!file) return json(res, 404, {error: 'not found'});
    res.writeHead(200, {'content-type': file.endsWith('.png') ? 'image/png' : 'image/webp', 'cache-control': 'max-age=86400'}); return fs.createReadStream(file).pipe(res);
  }
  const db = open();
  try {
    if (p === '/studio/api/radar') {
      const cards = new Set(load().map(c => c.key)), all = scored(db), found = outliers(db);
      const runs = db.prepare("select what, max(at) at from runs where ok = 1 and what like 'radar %' group by what").all();
      const failed = db.prepare("select what, note from runs r where ok = 0 and what like 'radar %' and at = (select max(at) from runs where what = r.what)").all();
      return json(res, 200, {rules: RULES, found: found.length, rising: rising(db).slice(0, 60).map(x => ({...thin(x), card: cards.has(key(x))})), posts: found.slice(0, 600).map(x => ({...thin(x), card: cards.has(key(x))})), total: all.length, accounts: new Set(all.map(p => p.platform + p.handle)).size, last: Math.max(0, ...runs.map(r => r.at)), failed});
    }
    if (p === '/studio/api/ideas') {
      const rank = new Map((read('rank.json') ?? []).map(r => [r.id, r])), v = ideas.votes(db), by = new Map(scored(db).map(x => [key(x), x]));
      const totals = Object.fromEntries(ideas.TIPOS.map(t => [t, [...rank.values()].filter(r => r.tipo === t).length]));
      return json(res, 200, {ideas: ideas.load().map(i => ({...i, rank: rank.get(i.id), de: totals[i.tipo], voto: v[i.id]?.vote ?? 0, voto_por: v[i.id]?.why ?? '', pedido: pedidoIdea(i),
        fuentes: (i.pruebas ?? []).map(k => by.has(k) ? thin(by.get(k)) : {texto: k})})), backtest: read('backtest-result.json')});
    }
    if (p === '/studio/api/pancho') {
      const notas = pancho.notes(), v = ideas.votes(db), by = new Map(scored(db).map(x => [key(x), x])), idea = new Map(ideas.load().map(i => [i.id, i])), pat = new Map(bank().patrones.map(x => [x.slug, x])), fmt = new Map(formats().map(f => [f.slug, f])), score = new Map((read('rank.json') ?? []).map(r => [r.id, r]));
      const from = ({tipo, ref}) => tipo === 'posteo' && by.has(ref) ? thin(by.get(ref)) : tipo === 'formato' && fmt.has(ref) ? {texto: 'Formato: ' + fmt.get(ref).nombre, x: fmt.get(ref).x, cuentas: fmt.get(ref).cuentas} : tipo === 'hook' && pat.has(ref) ? {texto: 'Hook: ' + pat.get(ref).patron, x: pat.get(ref).x, cuentas: pat.get(ref).cuentas} : tipo === 'idea' && idea.has(ref) ? {texto: 'Idea: ' + idea.get(ref).titulo, rank: score.get(ref)} : {texto: ref};
      return json(res, 200, {kit: pancho.kit(), ugc: Object.fromEntries(Object.entries(pancho.ugc()).filter(([id]) => id !== '_').map(([id, u]) => [id, {...u, pic: fs.existsSync(`${DIR}ugc/${id}.jpg`)}])), broll: pancho.broll(), ugcnota: 'Las recortadas son los 14 clips ya limpios (public/ugc/mae), espejados; se pueden recortar sobre cualquier fondo con src/ugc/cutout.py. Son de personas reales: chistes en segunda persona, nada dicho como su vida ni como su opinión de Posta.', items: pancho.load().map(i => ({...i, ...notas[i.id], viene: from(i.de), voto: v['pancho:' + i.id]?.vote ?? 0, voto_por: v['pancho:' + i.id]?.why ?? '', pedido: i.sirve === 'no' ? '' : pedidoPancho(i)}))});
    }
    if (p === '/studio/api/hooks') { const b = bank(); return json(res, 200, {total: b.hooks.length, patrones: b.patrones.map(x => ({...x, hooks: x.hooks.slice(0, 8).map(h => ({...h, cover: coverOf(h.key)}))}))}); }
    if (req.method === 'POST' && p === '/studio/api/vote') {
      const {id, vote, why} = await body(req);
      db.prepare('insert into votes values (?,?,?,?) on conflict (id) do update set vote = excluded.vote, why = excluded.why, at = excluded.at').run(String(id), Math.sign(Number(vote)) || 0, String(why ?? ''), Math.floor(Date.now() / 1000));
      return json(res, 200, {ok: true});
    }
    if (p === '/studio/api/formatos') return json(res, 200, formats().map(f => ({...f, cards: f.cards.map(c => ({...c, pedido: pedido(c)}))})));
    if (p === '/studio/api/nuestros') return json(res, 200, {...nuestros(db), failed: db.prepare("select what, note from runs r where ok = 0 and what like 'own %' and at = (select max(at) from runs where what = r.what)").all()});
    if (p === '/studio/api/cola') return json(res, 200, {cola: await cola(), ideas: db.prepare('select * from ideas order by id desc').all()});
    if (p === '/studio/api/job') return json(res, 200, job);
    if (req.method === 'POST' && p === '/studio/api/run') { const {what} = await body(req); return JOBS[what] ? json(res, start(what, JOBS[what]) ? 202 : 409, job) : json(res, 400, {error: 'what?'}); }
    if (req.method === 'POST' && p === '/studio/api/idea') {
      const {id, post, title, note, status} = await body(req);
      if (id) db.prepare('update ideas set status = ? where id = ?').run(String(status), Number(id));
      else db.prepare('insert into ideas (post, title, note, at) values (?,?,?,?)').run(String(post ?? ''), String(title ?? ''), String(note ?? ''), Math.floor(Date.now() / 1000));
      return json(res, 200, {ok: true});
    }
    json(res, 404, {error: 'not found'});
  } finally { db.close(); }
}

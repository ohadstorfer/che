// The ideas: node ideas.mjs            → checks ideas/*.json, says what is repeated or missing
//            node ideas.mjs brief      → data/brief.json: everything an agent needs to have ideas (IDEAS.md says how)
//            node ideas.mjs pairs [n] [hook|formato|video]  → data/pairs.json: blind pairs not judged yet (JUDGE.md)
//            node ideas.mjs rank       → reads judge/*.json, writes the score of each idea (Bradley–Terry) to data/rank.json
import fs from 'node:fs';
import {DIR, damped, open, rising, scored} from './lib.mjs';
import {bank} from './bank.mjs';
import {formats} from './cards.mjs';

const here = p => new URL(p, import.meta.url).pathname;
export const AREAS = ['espanol', 'argentina', 'general'], TIPOS = ['hook', 'formato', 'video'];
export const LENTES = ['trasplante', 'despegando', 'pregunta', 'comentario', 'contraste', 'cultura', 'personaje', 'tendencia'];
const readAll = dir => fs.existsSync(here(dir)) ? fs.readdirSync(here(dir)).filter(f => f.endsWith('.json')).flatMap(f => { const j = JSON.parse(fs.readFileSync(here(dir) + f, 'utf8')); return Array.isArray(j) ? j.map(i => ({...i, tanda: f.slice(0, 10), archivo: f.slice(11, -5)})) : [j]; }) : [];
export const load = () => readAll('./ideas/');
const words = s => new Set(String(s ?? '').toLowerCase().match(/[a-záéíóúñ]{4,}/g) ?? []);
/** How much two texts share (0–1): a cheap alarm for ideas that are the same one twice. */
export const alike = (a, b) => { const x = words(a), y = words(b); if (!x.size || !y.size) return 0; let n = 0; for (const w of x) if (y.has(w)) n++; return n / Math.min(x.size, y.size); };

export function problems(i) {
  const bad = [], need = (ok, w) => ok || bad.push(w);
  need(/^[a-z0-9-]+$/.test(i.id ?? ''), 'id'); need(AREAS.includes(i.area), 'area'); need(TIPOS.includes(i.tipo), 'tipo'); need(i.titulo, 'titulo'); need(i.en_una, 'en_una');
  need(i.hook?.texto || i.hook?.dicho, 'hook'); need(i.hook?.visual, 'hook.visual'); need(LENTES.includes(i.lente), 'lente'); need(i.por_que, 'por_que'); need(i.a_quien, 'a_quien');
  if (i.tipo !== 'hook') need(i.guion?.length >= 3, 'guion');
  if (i.tipo === 'formato') need(i.episodios?.length >= 5, 'episodios (5 o más)');
  if (i.tipo === 'hook') need(i.variantes?.length >= 3, 'variantes (3 o más)');
  need(Array.isArray(i.pruebas) && i.pruebas.length, 'pruebas'); need(['hoy', 'grabar', 'pago'].includes(i.se_hace), 'se_hace'); need(i.prueba?.variable && i.prueba?.numero, 'prueba');
  need(!/\b(usted|ustedes tienen|t[uú] (eres|tienes))\b/i.test(i.hook?.texto ?? '') || i.lente === 'contraste', 'hook con usted/tú');
  return bad;
}
/** Ratings from blind duels ("a" beat "b"), Bradley–Terry with one imaginary draw against an average idea, so few duels can't give extremes. */
export function rank(duels) {
  const ids = [...new Set(duels.flatMap(d => [d.a, d.b]))], s = new Map(ids.map(i => [i, 1]));
  for (let k = 0; k < 200; k++) for (const i of ids) {
    let wins = 0.5, den = 1 / (s.get(i) + 1);
    for (const d of duels) if (d.a === i || d.b === i) { const o = d.a === i ? d.b : d.a; wins += d.gana === i ? 1 : 0; den += 1 / (s.get(i) + s.get(o)); }
    s.set(i, wins / den);
  }
  return ids.map(id => ({id, score: s.get(id) / (1 + s.get(id)), duelos: duels.filter(d => d.a === id || d.b === id).length, ganados: duels.filter(d => d.gana === id).length})).sort((a, b) => b.score - a.score);
}
export const votes = db => Object.fromEntries(db.prepare('select id, vote, why, at from votes').all().map(v => [v.id, v]));
export const duels = () => readAll('./judge/').filter(d => d.a && d.b && d.gana);

if (process.argv[1] === here('./ideas.mjs')) {
  const db = open(), what = process.argv[2], list = load();
  if (what === 'brief') {
    const posts = scored(db), b = bank(posts), v = votes(db), by = new Map([...list.map(i => [i.id, i]), ...(await import('./pancho.mjs')).load().map(i => ['pancho:' + i.id, i])]);
    const short = p => ({key: `${p.platform}-${p.id}`, cuenta: p.handle, grupo: p.grp, x: +p.x.toFixed(1), vistas: p.views, titulo: p.title.slice(0, 160)});
    const own = db.prepare("select kind, count(*) n, group_concat(title, ' || ') t from posts where own = 1 and kind is not null group by kind").all().map(k => ({tipo: k.kind, n: k.n, ejemplos: k.t.split(' || ').slice(0, 6).map(t => t.slice(0, 110))}));
    fs.writeFileSync(DIR + 'brief.json', JSON.stringify({
      gusto: {si: Object.values(v).filter(x => x.vote > 0).map(x => ({idea: by.get(x.id)?.en_una ?? x.id, por_que: x.why})), no: Object.values(v).filter(x => x.vote < 0).map(x => ({idea: by.get(x.id)?.en_una ?? x.id, por_que: x.why}))},
      ya_publicado: own, ideas_que_ya_tenemos: [...list, ...(await import('./pancho.mjs')).load().filter(i => i.de.tipo !== 'idea' && i.sirve !== 'no')].map(i => i.en_una),
      patrones: b.patrones.map(p => ({slug: p.slug, patron: p.patron, cuentas: p.cuentas, x: Math.round(p.x), grupos: p.grupos, ejemplos: p.hooks.slice(0, 3).map(h => ({key: h.key, texto: h.texto, x: Math.round(h.x)}))})),
      formatos: formats().map(f => ({slug: f.slug, nombre: f.nombre, jugada: f.jugada, nota: f.nota, cuentas: f.cuentas, x: Math.round(f.x), enNormales: f.enNormales, fichas: f.cards.map(c => c.key)})),
      con_cuadros: fs.readdirSync(DIR + 'media').filter(d => posts.some(p => `${p.platform}-${p.id}` === d && p.x >= 4 && p.views >= 5000)).map(d => short(posts.find(p => `${p.platform}-${p.id}` === d))), // data/media/<key>/sheet.jpg (frames with their second) and transcript.txt
      despegando: rising(db).slice(0, 40).map(short),
      mejores: Object.fromEntries(['argentina', 'idiomas', 'general', 'profe', 'aprende', 'ingles', 'app'].map(g => [g, posts.filter(p => p.grp === g && p.x >= 5 && p.views >= 5000 && !p.boost).sort((x, y) => damped(y) - damped(x)).slice(0, 30).map(short)])),
      ...(fs.existsSync(DIR + 'signals.json') ? JSON.parse(fs.readFileSync(DIR + 'signals.json', 'utf8')) : {}),
    }, null, 1));
    console.log('data/brief.json');
  } else if (what === 'pairs') {
    // Every idea meets `n` others of its own kind (hooks against hooks): comparing a line with a whole format says nothing.
    const n = +(process.argv[3] ?? 8), pairs = [], seen = new Set(duels().map(d => [d.a, d.b].sort().join('|'))), view = i => ({en_una: i.en_una, hook: i.hook, guion: i.guion, variantes: i.tipo === 'hook' ? i.variantes : undefined, episodios: i.episodios?.slice(0, 4)});
    for (const t of process.argv[4] ? [process.argv[4]] : TIPOS) { const g = list.filter(i => i.tipo === t && !problems(i).length);
      for (let step = 1; step <= Math.ceil(n / 2); step++) for (let k = 0; k < g.length; k++) { // round-robin by distance, sides alternated
        const jump = 1 + ((step * 7) % Math.max(1, g.length - 1)), a = g[k], b = g[(k + jump) % g.length], id = [a.id, b.id].sort().join('|');
        if (a !== b && !seen.has(id)) { seen.add(id); const flip = (k + step) % 2; pairs.push(flip ? [b, a] : [a, b]); }
      } }
    fs.writeFileSync(DIR + 'pairs.json', JSON.stringify(pairs.map(([a, b]) => ({a: a.id, b: b.id}))));
    fs.writeFileSync(DIR + 'pitches.json', JSON.stringify(Object.fromEntries(list.map(i => [i.id, view(i)])), null, 1));
    console.log(`${pairs.length} duelos`);
  } else if (what === 'rank') {
    const r = TIPOS.flatMap(t => rank(duels().filter(d => list.find(i => i.id === d.a)?.tipo === t)).map((x, k) => ({...x, tipo: t, puesto: k + 1, por: Object.fromEntries([...new Set(duels().map(d => d.archivo.split('-')[0]))].map(j => { const l = duels().filter(d => d.archivo.split('-')[0] === j && (d.a === x.id || d.b === x.id)); return [j, [l.filter(d => d.gana === x.id).length, l.length]]; }))})));
    fs.writeFileSync(DIR + 'rank.json', JSON.stringify(r, null, 1)); for (const x of r) console.log(x.tipo, x.puesto, x.score.toFixed(2), `${x.ganados}/${x.duelos}`, x.id);
  } else {
    const keys = new Set(scored(db).map(p => `${p.platform}-${p.id}`)), ids = new Set(); let n = 0;
    for (const i of list) { const b = problems(i); if (ids.has(i.id)) b.push('id repetido'); ids.add(i.id); for (const k of i.pruebas ?? []) if (/^(tiktok|youtube)-/.test(k) && !keys.has(k)) b.push('prueba que no existe: ' + k); if (b.length) { n++; console.log('✗', i.id, b.join(', ')); } }
    console.log(`${list.length} ideas, ${n} con problemas`);
    for (let a = 0; a < list.length; a++) for (let b = a + 1; b < list.length; b++) { const s = alike(list[a].en_una + ' ' + list[a].hook?.texto, list[b].en_una + ' ' + list[b].hook?.texto); if (s > 0.6) console.log('≈', s.toFixed(2), list[a].id, list[b].id); }
  }
}

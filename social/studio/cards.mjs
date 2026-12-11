// The cards: node cards.mjs checks every file in cards/ and prints what is wrong with each.
import fs from 'node:fs';
import {CARDS, open, scored, median} from './lib.mjs';
import {key} from './prepare.mjs';

const HOOKS = ['pregunta', 'curiosidad', 'identidad', 'error', 'contra', 'prueba', 'resultado', 'escena', 'lista', 'desafio'];
const MOTIVES = ['identidad', 'utilidad', 'risa', 'asombro', 'debate', 'desafio', 'ternura', 'bronca'];
const ASKS = ['seguir', 'guardar', 'comentar', 'mandar', 'link', 'app', 'ninguno'];
export const formatNames = () => JSON.parse(fs.readFileSync(new URL('./formats.json', import.meta.url), 'utf8'));

export function problems(c) {
  const bad = [], need = (ok, what) => ok || bad.push(what);
  need(c.resumen, 'resumen'); need(c.hook?.visual, 'hook.visual'); need(HOOKS.includes(c.hook?.tipo), 'hook.tipo'); need(c.hook?.concreto >= 1 && c.hook?.concreto <= 5, 'hook.concreto');
  need(c.valor?.promesa, 'valor.promesa'); need(c.valor?.ritmo?.length >= 2, 'valor.ritmo'); need(c.valor?.motivo?.length && c.valor.motivo.every(m => MOTIVES.includes(m)), 'valor.motivo');
  need(ASKS.includes(c.cta?.pedido), 'cta.pedido'); need(Array.isArray(c.contraste?.tiene_y_los_normales_no), 'contraste'); need(c.otras_explicaciones?.length, 'otras_explicaciones');
  need(/^[a-z0-9-]+$/.test(c.formato?.slug ?? ''), 'formato.slug'); need(['alta', 'media', 'baja'].includes(c.posta?.sirve), 'posta.sirve'); need(c.posta?.hook_en, 'posta.hook_en'); need(c.posta?.prueba, 'posta.prueba');
  return bad;
}
export function load() {
  return fs.readdirSync(CARDS).filter(f => f.endsWith('.json')).map(f => ({file: f, ...JSON.parse(fs.readFileSync(CARDS + f, 'utf8'))}));
}
/** Cards grouped in formats. Grade: B = 3 accounts or more and rare among the normal posts; C = fewer accounts; D = one post. */
export function formats(cards = load(), posts = scored(open())) {
  const byKey = new Map(posts.map(p => [key(p), p])), names = formatNames(), out = new Map();
  for (const c of cards) {
    const p = byKey.get(c.key), f = out.get(c.formato.slug) ?? {slug: c.formato.slug, nombre: names[c.formato.slug]?.nombre ?? c.formato.nombre, jugada: names[c.formato.slug]?.jugada ?? c.formato.jugada, cards: []};
    f.cards.push({...c, x: p?.x, handle: p?.handle, views: p?.views}); out.set(f.slug, f);
  }
  return [...out.values()].map(f => {
    const cuentas = new Set(f.cards.map(c => c.handle)).size, ctl = f.cards.flatMap(c => c.contraste.formato_en_controles ?? []);
    const enNormales = ctl.length ? ctl.filter(Boolean).length / ctl.length : null;
    return {...f, cuentas, x: median(f.cards.map(c => c.x)), enNormales, nota: cuentas >= 3 && enNormales != null && enNormales <= 0.34 ? 'B' : f.cards.length > 1 ? 'C' : 'D'};
  }).sort((a, b) => b.cuentas - a.cuentas || b.x - a.x);
}
if (process.argv[1] === new URL(import.meta.url).pathname) {
  const list = load(); let n = 0;
  for (const c of list) { const b = problems(c); if (b.length) { n++; console.log('✗', c.file, b.join(', ')); } }
  console.log(`${list.length} fichas, ${n} con problemas`);
  for (const f of formats(list)) console.log(f.nota, `${f.cuentas} cuentas`, `${f.x?.toFixed(1)}x`, `en normales ${f.enNormales == null ? '—' : Math.round(f.enNormales * 100) + '%'}`, f.slug);
}

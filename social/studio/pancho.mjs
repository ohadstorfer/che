// node pancho.mjs → checks pancho/*.json (adaptations to Pancho, see PANCHO.md) and says what is missing
import fs from 'node:fs';
import {DIR} from './lib.mjs';
import {alike} from './ideas.mjs';
const here = p => new URL(p, import.meta.url).pathname, words = f => new Set(fs.existsSync(DIR + f) ? fs.readFileSync(DIR + f, 'utf8').split(/\s+/) : []);
export const kit = () => JSON.parse(fs.readFileSync(here('kit.json'), 'utf8'));
export const load = () => fs.readdirSync(here('pancho')).filter(f => f.endsWith('.json')).flatMap(f => JSON.parse(fs.readFileSync(here('pancho/') + f, 'utf8')).map(i => ({...i, archivo: f.slice(0, -5)})));
/** What a stranger said of each one, blind (judge/*-pancho-notas.json): the mean of stopping, finishing and sending, 1–5. */
export function notes() {
  const out = {};
  for (const f of fs.readdirSync(here('judge')).filter(f => f.endsWith('-pancho-notas.json'))) for (const [id, n] of Object.entries(JSON.parse(fs.readFileSync(here('judge/') + f, 'utf8')))) out[id] = {pararia: +((n.para + n.termina + n.manda) / 3).toFixed(1), pararia_por: n.por, para: n.para, termina: n.termina, manda: n.manda};
  return out;
}
/** Where a drawing lives, by name; only names in poses.txt / objects.txt exist. */
export function drawing(name) {
  for (const dir of ['words', 'capybara', 'objects']) for (const ext of ['webp', 'png']) { const f = here(`../../assets/images/${dir}/${name}.${ext}`); if (/^[a-z0-9-]+$/.test(name ?? '') && fs.existsSync(f)) return f; }
  return null;
}
export const ugc = () => JSON.parse(fs.readFileSync(here('ugc.json'), 'utf8'));
export const broll = () => fs.existsSync(here('broll.json')) ? JSON.parse(fs.readFileSync(here('broll.json'), 'utf8')) : {};
const APP = ['clase', 'palabras', 'cultura', 'llamada', 'correccion', 'racha', 'cierre'];
export function problems(i, k = kit(), U = ugc(), B = broll()) {
  const bad = [], need = (ok, w) => ok || bad.push(w), all = {...k.reel, ...k.carrusel, ...k.ugc};
  need(/^[a-z0-9-]+$/.test(i.id ?? ''), 'id'); need(['reel', 'carrusel', 'hook'].includes(i.es), 'es'); need(i.de?.tipo && i.de?.ref, 'de'); need(i.nombre && i.en_una && i.original, 'nombre/en_una/original');
  need(['alta', 'media', 'baja', 'no'].includes(i.sirve), 'sirve');
  if (i.sirve === 'no') { need(i.que_se_pierde, 'que_se_pierde'); return bad; }
  need(i.kit?.length && i.kit.every(x => all[x]), 'kit ' + (i.kit ?? []).filter(x => !all[x])); need(i.hook?.texto && i.hook?.visual, 'hook'); need(['sin', 'app', 'nueva'].includes(i.voz), 'voz'); need(['listo', 'medio', 'mucho'].includes(i.esfuerzo), 'esfuerzo'); need(Array.isArray(i.nuevo), 'nuevo'); need(i.prueba, 'prueba');
  const steps = i.es === 'carrusel' ? i.laminas : i.guion;
  need(steps?.length >= (i.es === 'carrusel' ? 4 : i.es === 'hook' ? 2 : 3), i.es === 'carrusel' ? 'laminas' : 'guion');
  for (const s of steps ?? []) for (const n of [s.pose, s.objeto]) if (n && !drawing(n)) bad.push('no existe: ' + n);
  for (const s of steps ?? []) { if (s.ugc && !U[s.ugc]) bad.push('gesto que no existe: ' + s.ugc); for (const b of [s.broll, s.broll2]) if (b && !B[b]) bad.push('clip que no existe: ' + b); if (s.app && !APP.includes(s.app)) bad.push('app: ' + s.app); if (i.archivo?.startsWith('ugc') && !(s.ugc || s.broll || s.app || s.pose || s.objeto || s.que)) bad.push('cuadro vacío'); }
  return bad;
}
if (process.argv[1] === here('./pancho.mjs')) {
  const l = load(), k = kit(), ids = new Set(); let n = 0;
  for (const i of l) { const b = problems(i, k); if (ids.has(i.id)) b.push('id repetido'); ids.add(i.id); if (b.length) { n++; console.log('✗', i.archivo, i.id, b.join(', ')); } }
  console.log(`${l.length} adaptaciones, ${l.filter(i => i.sirve === 'no').length} que no van, ${n} con problemas`);
  for (let a = 0; a < l.length; a++) for (let b = a + 1; b < l.length; b++) if (l[a].sirve !== 'no' && l[b].sirve !== 'no' && alike(l[a].en_una + l[a].hook?.texto, l[b].en_una + l[b].hook?.texto) > 0.6) console.log('≈', l[a].id, l[b].id);
}

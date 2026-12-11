// The content inventory: every piece of every type, with its files, its posts and one status. Nothing here writes outside registry.json.
//   node inventory.mjs [type]   prints the counts (or one type's pieces)
// Status, first that applies (a piece can be queued and already posted elsewhere; the page shows both):
//   rejected   registry.json says so (or Studio: "no sirve")
//   queued     Buffer has it scheduled, or Facebook holds it for a future date
//   posted     the network or Buffer confirms it (or registry.json, written by the user)
//   approved   in the rotation (social_items, active) or in social/approved/, with no post yet
//   rendered   a file exists with no approval on record
//   defined    in the data files, with no file found
//   idea       a Studio idea or storyboard
//   old        its only files are in celeb/old (replaced versions)
//   unknown    two sources disagree, or only our own table says it went out. Never a guess; `why` says which.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {DatabaseSync} from 'node:sqlite';
import {ROOT, localFiles} from '../library.mjs';
import {TYPES, pieces} from './types.mjs';
import {read} from './sources.mjs';

const HERE = new URL('.', import.meta.url).pathname, SOCIAL = path.join(HERE, '..');
export const REGISTRY = HERE + 'registry.json';
export const STATUSES = ['idea', 'defined', 'rendered', 'approved', 'queued', 'posted', 'rejected', 'old', 'unknown'];
export const registry = () => JSON.parse(fs.readFileSync(REGISTRY, 'utf8'));
const MEDIA = /\.(mp4|mov|png|jpe?g)$/i;
const NET = {twitter: 'x', 'instagram': 'instagram', facebook: 'facebook', tiktok: 'tiktok', youtube: 'youtube', x: 'x'};

const walk = dir => !fs.existsSync(dir) ? [] : fs.readdirSync(dir, {withFileTypes: true}).flatMap(e => e.name.startsWith('.') ? [] : e.isDirectory() ? walk(path.join(dir, e.name)) : MEDIA.test(e.name) ? [path.join(dir, e.name)] : []);
/** The piece a file belongs to: its folder's name for slides, its own name without -v3, quiz- or -thumb for the rest. */
function pieceOf(file, ids) {
  const base = path.basename(file).replace(/\.\w+$/, ''), dir = path.basename(path.dirname(file));
  for (const k of [base, base.replace(/-v\d+$/, ''), base.replace(/^quiz-/, ''), base.replace(/-thumb$/, ''), base.replace(/-f?\d+$/, ''), dir]) if (ids.has(k)) return k;
  return null;
}
/** Every media file we can see: {file (absolute, or null when only on S3), rel, place, at, size}. */
function files(s3) {
  const out = [], local = new Set();
  for (const rel of localFiles()) { local.add(rel); const st = fs.statSync(path.join(ROOT, rel)); out.push({file: path.join(ROOT, rel), rel, place: s3?.[rel] === st.size ? 'acá + S3' : 'posta-videos', at: st.mtimeMs, size: st.size}); }
  for (const [rel, size] of Object.entries(s3 ?? {})) if (!local.has(rel)) out.push({file: null, rel, place: 'S3', size});
  for (const [root, place] of [[path.join(SOCIAL, 'approved'), 'approved'], [path.join(SOCIAL, 'out'), 'out'], [path.join(os.homedir(), 'Movies/posta-hooks-mae'), 'Movies']])
    for (const f of walk(root)) { const st = fs.statSync(f); out.push({file: f, rel: path.relative(root, f), place, at: st.mtimeMs, size: st.size}); }
  return out;
}

export async function inventory() {
  const reg = registry(), src = Object.fromEntries(['db', 'buffer', 's3', 'youtube'].map(n => [n, read(n)]));
  const now = Date.now(), {pieces: list, errors} = await pieces();
  for (const i of reg.ideas ?? []) list.push({...i, idea: true, from: i.from ?? 'registry.json'});
  const by = new Map(list.map(p => [p.id, Object.assign(p, {files: [], posts: [], why: []})]));

  // files
  const loose = [];
  for (const f of files(src.s3?.data)) {
    if (f.rel.startsWith('_scratch/') || f.rel.startsWith('stills/') || /^(store|onboarding|rig)\//.test(f.rel) || /^onb-/.test(f.rel) || /(^|\/)(preview|check)\//.test(f.rel)) continue; // previews, stills and app material, not for the networks
    const id = pieceOf(f.rel, by);
    if (id) by.get(id).files.push(f); else if (!/preview\/|sheet\d?\.jpg$|\/mate-test\//.test(f.rel)) loose.push(f);
  }

  // posts: our table first, then Buffer on top (it knows whether the post really went out)
  const bufPosts = src.buffer?.data ?? null, buf = new Map((bufPosts ?? []).map(b => [b.id, b])), tied = new Set(), unknownItems = [];
  const items = new Map((src.db?.data?.items ?? []).map(i => [i.id, i]));
  for (const r of src.db?.data?.posts ?? []) {
    const p = by.get(r.i); if (!p) { unknownItems.push(r); continue; }
    const at = Date.parse(r.at), net = NET[r.c] ?? r.c, b = buf.get(r.b), viaBuffer = ['tiktok', 'youtube', 'twitter'].includes(r.c);
    let post;
    if (b) { tied.add(b.id); post = {net, at: Date.parse(b.at), state: b.st === 'sent' ? 'posted' : b.st === 'error' ? 'failed' : 'queued', by: 'Buffer', link: b.link, err: b.err}; }
    else if (r.c === 'instagram' && r.b.startsWith('ig:')) post = {net, at, state: 'posted', by: 'id que devolvió Instagram al publicar'};
    else if (at > now) post = {net, at, state: viaBuffer && bufPosts ? 'conflict' : 'queued', by: viaBuffer ? 'nuestra base; Buffer no lo tiene' : 'nuestra base (programado en la página de Facebook)'};
    else post = {net, at, state: 'unverified', by: viaBuffer ? 'nuestra base; Buffer no lo tiene' : `nuestra base (${net} sin verificar)`};
    p.posts.push(post);
  }
  const bare = l => l?.replace(/\?utm_.*$/, ''), regLinks = new Set(Object.values(reg.pieces ?? {}).flatMap(r => (r.posts ?? []).map(p => p.link)).filter(Boolean));
  // Buffer posts our table doesn't know: tied by the media's name, never by the caption
  const strays = [];
  for (const b of bufPosts ?? []) {
    if (tied.has(b.id)) continue;
    const name = decodeURIComponent((b.media ?? '').split('/').pop() ?? '').replace(/\.\w+$/, '').replace(/-[0-9a-f]{8}$/, '').replace(/^quiz-/, ''), dir = (b.media ?? '').split('/').at(-2);
    const vid = /watch\?v=([\w-]{11})/.exec(b.link ?? '')?.[1];
    if (vid && Object.values(src.youtube?.data ?? {}).some(y => y.videoId === vid)) continue; // a long video, counted below
    if (regLinks.has(bare(b.link))) continue;
    const p = by.get(name) ?? by.get(dir), post = {net: NET[b.c] ?? b.c, at: Date.parse(b.at), state: b.st === 'sent' ? 'posted' : b.st === 'error' ? 'failed' : 'queued', by: 'Buffer (no está en nuestra base)', link: bare(b.link), err: b.err};
    if (p) p.posts.push(post); else strays.push({...post, title: b.text});
  }
  for (const [id, y] of Object.entries(src.youtube?.data ?? {})) by.get(id)?.posts.push({net: 'youtube', at: Date.parse(y.publishAt), link: `https://youtu.be/${y.videoId}`,
    state: Date.parse(y.publishAt) > now ? 'queued' : y.code === 200 ? 'posted' : 'unverified', by: y.code === 200 ? 'YouTube (público)' : `YouTube respondió ${y.code}`});

  // our own posts as the networks list them (Studio's daily reading), to find what went out by hand
  let own = [], votes = {}, studioAt = null;
  try {
    const db = new DatabaseSync(path.join(SOCIAL, 'studio/data/studio.db'), {readOnly: true});
    own = db.prepare('select platform, id, url, title, published, item from posts where own = 1').all();
    studioAt = db.prepare("select max(at) a from runs where ok = 1 and what = 'own tiktok'").get()?.a * 1000;
    votes = Object.fromEntries(db.prepare('select id, vote from votes').all().map(v => [v.id, v.vote])); db.close();
  } catch (e) { errors.push('Studio: ' + e.message); }
  const bufLinks = new Set((bufPosts ?? []).map(b => /([\w-]{11,})\/?$/.exec(bare(b.link) ?? '')?.[1]).filter(Boolean));
  const ytIds = new Set(Object.values(src.youtube?.data ?? {}).map(y => y.videoId));
  for (const o of own) if (!o.item && !regLinks.has(o.url) && !bufLinks.has(o.id) && !ytIds.has(o.id)) strays.push({net: NET[o.platform] ?? o.platform, at: o.published * 1000, state: 'posted', by: 'la red (subido a mano)', link: o.url, title: o.title});

  const plan = new Map(); for (const p of src.db?.data?.plan ?? []) (plan.get(p.i) ?? plan.set(p.i, []).get(p.i)).push(p.d);
  for (const p of list) {
    const r = reg.pieces?.[p.id] ?? {}, it = items.get(p.id);
    for (const x of r.posts ?? []) p.posts.push({net: x.net, at: x.at ? Date.parse(x.at) : null, link: x.link ?? null, state: 'posted', by: x.by ?? 'registro'});
    p.posts.sort((a, b) => (a.at ?? 0) - (b.at ?? 0));
    p.plan = plan.get(p.id) ?? []; p.inactive = it ? !it.active : false; p.note = r.note ?? ''; p.pool = !!it;
    if (it && !it.active) p.why.push('fuera de la rotación (active = false)');
    for (const x of p.posts) if (x.state === 'failed') p.why.push(`falló en ${x.net} el ${new Date(x.at).toISOString().slice(0, 10)}: ${x.err}`);
    const has = s => p.posts.some(x => x.state === s), inApproved = p.files.some(f => f.place === 'approved');
    p.postedToo = has('posted');
    const conflict = has('conflict');
    if (conflict) p.why.push('nuestra base lo da por programado pero Buffer no lo tiene');
    if (has('unverified') && !has('posted')) p.why.push('solo nuestra base dice que salió; la red no lo confirma');
    if (r.unknown) p.why.push(r.unknown);
    const rendered = p.files.some(f => !/\.(png|jpe?g)$/i.test(f.rel) || ['words', 'drake', 'ad', 'carousel-value'].includes(p.type));
    const onlyOld = p.files.length && p.files.every(f => f.rel.startsWith('celeb/old/'));
    if (r.status === 'rejected') p.status = 'rejected';
    else if (conflict || r.unknown) p.status = 'unknown';
    else if (has('queued')) p.status = 'queued';
    else if (has('posted')) p.status = 'posted';
    else if (has('unverified')) p.status = 'unknown';
    else if (r.status) p.status = r.status;
    else if ((it && it.active) || inApproved) p.status = 'approved';
    else if (p.sirve === 'no') { p.status = 'rejected'; p.why.push('Studio: no sirve'); }
    else if (p.voteId && votes[p.voteId] === -1) { p.status = 'rejected'; p.why.push('voto "No" en Studio'); }
    else if (p.idea) p.status = 'idea';
    else if (onlyOld) { p.status = 'old'; p.why.push('solo hay versiones viejas (celeb/old)'); }
    else if (rendered) {
      p.status = 'rendered';
      p.why.push('hay archivo y ninguna aprobación registrada');
      if (p.files.some(f => /S3/.test(f.place))) p.why.push('está en S3, pero ahí se subió todo junto el 6/11: no prueba que esté aprobada');
    } else p.status = 'defined';
  }
  // The whole upcoming queue, one row per post
  const queue = list.flatMap(p => p.posts.filter(x => x.state === 'queued').map(x => ({...x, id: p.id, type: p.type, title: p.title}))).concat(strays.filter(s => s.state === 'queued').map(s => ({...s, id: null}))).sort((a, b) => a.at - b.at);
  return {
    types: TYPES, statuses: STATUSES, queue, loose: loose.map(({rel, place, size}) => ({rel, place, size})), strays: strays.filter(s => s.state !== 'queued').sort((a, b) => b.at - a.at),
    unknownItems, notes: reg.notes ?? [], errors, sources: {...Object.fromEntries(Object.entries(src).map(([n, s]) => [n, {at: s?.at ?? null, error: s?.error}])), studio: {at: studioAt}},
    pieces: list.map(p => ({...p, files: p.files.sort((a, b) => (b.at ?? 0) - (a.at ?? 0)).slice(0, 12).map(({file, ...f}) => f), nfiles: p.files.length})),
  };
}
/** Absolute path of a piece's file, for the preview: only files the inventory itself lists. */
export function resolve(place, rel) {
  const root = {approved: path.join(SOCIAL, 'approved'), out: path.join(SOCIAL, 'out'), Movies: path.join(os.homedir(), 'Movies/posta-hooks-mae'), 'posta-videos': ROOT, 'acá + S3': ROOT}[place];
  const f = root && path.join(root, rel);
  return f && f.startsWith(root + path.sep) && MEDIA.test(f) && fs.existsSync(f) ? f : null;
}
if (import.meta.url === `file://${process.argv[1]}`) {
  const inv = await inventory(), only = process.argv[2];
  if (only) for (const p of inv.pieces.filter(p => p.type === only)) console.log(p.status.padEnd(9), (p.line ?? '').padEnd(7), p.id, '|', p.title.slice(0, 60), '|', p.why.join('; '));
  else {
    for (const t of inv.types) { const l = inv.pieces.filter(p => p.type === t.id); console.log(t.id.padEnd(15), String(l.length).padStart(4), STATUSES.map(s => [s, l.filter(p => p.status === s).length]).filter(x => x[1]).map(x => x.join(' ')).join(' · ')); }
    console.log('cola', inv.queue.length, '· subidos sin pieza', inv.strays.length, '· archivos sin pieza', inv.loose.length, '· errores', inv.errors.join('; ') || 'ninguno');
  }
}

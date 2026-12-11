// The content types, and which defined pieces belong to each (read from the same data files the videos render from).
import fs from 'node:fs';
const D = p => new URL('../' + p, import.meta.url);
// Read fresh on every request: the ?v= makes Node load the file again when it changed.
const load = async p => import(D(p).href + '?v=' + fs.statSync(D(p)).mtimeMs);
const json = p => JSON.parse(fs.readFileSync(D(p), 'utf8'));
const maybe = async (f, empty = []) => { try { return await f(); } catch (e) { maybe.errors.push(e.message); return empty; } };
maybe.errors = [];

// agent = .claude/agents/<agent>.md
export const TYPES = [
  {id: 'ugc-demo', name: 'UGC hook + demo', agent: 'posta-ugc-demo'},
  {id: 'ugc-value', name: 'UGC hook + valor + CTA', agent: 'posta-ugc-value'},
  {id: 'carousel-value', name: 'Carruseles hook + valor + CTA', agent: 'posta-carousel-value'},
  {id: 'vibes', name: 'Vibes de Argentina', agent: 'posta-vibes'},
  {id: 'words', name: 'Carruseles de palabra', agent: 'posta-word-drake'},
  {id: 'drake', name: 'Drake (quiz reel + carrusel)', agent: 'posta-word-drake'},
  {id: 'wotd', name: 'Palabra del día (quiz reel)', agent: 'posta-word-drake'},
  {id: 'versus-es', name: 'Versus España', agent: 'posta-pancho-duels'},
  {id: 'versus-mx', name: 'Versus México', agent: 'posta-pancho-duels'},
  {id: 'versus-tour', name: 'Versus turista', agent: 'posta-pancho-duels'},
  {id: 'versus-other', name: 'Versus sueltos', agent: 'posta-pancho-duels'},
  {id: 'box', name: 'Boxeo de puteadas', agent: 'posta-pancho-duels'},
  {id: 'literal', name: 'Literal vs. de verdad', agent: 'posta-literal'},
  {id: 'celeb', name: 'Can you understand…? (famosos)', agent: 'posta-celeb'},
  {id: 'youtube', name: 'YouTube largos', agent: 'posta-youtube'},
  {id: 'tweet', name: 'Tweets (X)', agent: 'posta-x'},
  {id: 'culture', name: 'Reels de cultura', agent: null},
  {id: 'tier', name: 'Tier list de Pancho', agent: null},
  {id: 'ad', name: 'Anuncios (imagen)', agent: null},
  {id: 'text', name: 'Videos de texto (viejos)', agent: null},
  {id: 'pancho', name: 'Pancho: ideas y prototipos', agent: null},
  {id: 'idea', name: 'Ideas sin formato', agent: null},
];
const txt = s => String(s ?? '').replace(/\s+/g, ' ').trim();

export async function pieces() {
  maybe.errors = [];
  const out = [], add = (type, id, title, more = {}) => out.push({type, id, title: txt(title), ...more});
  const list = (p, k) => maybe(async () => (await load(p))[k] ?? []);
  for (const r of await list('src/ugc/reels.mjs', 'UGC')) add('ugc-demo', r.id, r.hook);
  for (const r of await list('src/ugc/mae-hooks.mjs', 'MAE')) add('ugc-demo', r.id, r.hook);
  for (const r of await list('src/ugc/list-reels.mjs', 'LISTS')) add('ugc-value', r.id, r.hook.text);
  for (const r of await list('src/vibes/reels.mjs', 'VIBES')) add('vibes', r.id, r.text);
  for (const c of await list('src/carousel-value/carousels.mjs', 'VALUE_CAROUSELS')) add('carousel-value', c.id, c.hook, {line: c.line});
  for (const c of await list('src/carousel/carousels.mjs', 'CAROUSELS')) add('words', c.id, `${c.word}: ${c.kicker}`);
  const hooks = await maybe(async () => (await load('approved/hooks.mjs')).DRAKE_HOOKS, {});
  for (const c of await list('src/carousel/drakes.mjs', 'DRAKES')) add('drake', c.id, hooks[c.id] ?? c.topic);
  for (const q of await list('src/carousel/wordquiz.mjs', 'WORD_QUIZZES')) add('wotd', q.id, `Palabra del día: ${q.word}`);
  for (const r of await list('src/versus/reels.mjs', 'VERSUS')) {
    const t = /^versus-(0[3-7]|es-)/.test(r.id) ? 'versus-es' : /^versus-(0[89]|10|mx-)/.test(r.id) ? 'versus-mx' : /^versus-(11|tour-)/.test(r.id) ? 'versus-tour' : 'versus-other';
    add(t, r.id, r.pairs?.[0] ? `${txt(r.pairs[0].left)} vs ${txt(r.pairs[0].right)}` : r.id);
  }
  for (const r of await list('src/box/reels.mjs', 'BOX')) add('box', r.id, `${r.left?.name ?? ''} vs Argentina`);
  for (const r of await list('src/literal/reels.mjs', 'LITERAL')) add('literal', r.id, r.items.map(i => i.w).join(' · '));
  for (const r of await list('src/celeb/reels.mjs', 'CELEBS')) add('celeb', r.id, `${r.who}: ${r.id.replace(/^celeb-\d+-/, '')}`);
  for (const v of await list('src/yt/videos.mjs', 'VIDEOS')) add('youtube', v.id, v.id.replace(/^yt-/, '').replaceAll('-', ' '));
  for (const t of await list('approved/tweets.mjs', 'TWEETS')) add('tweet', t.id, t.text ?? t.title);
  for (const r of await list('src/culture/reels.mjs', 'CULTURE')) add('culture', r.id, r.id.replace(/^culture-\d+-/, ''));
  for (const r of await list('src/tier/reels.mjs', 'TIERS')) add('tier', r.id, r.hook);
  for (const a of await list('src/ads/ads.mjs', 'ADS')) add('ad', a.id, a.text ?? a.id);
  for (const id of await list('ids.mjs', 'VIDEOS')) add('text', id, id);
  for (const r of await list('src/pancho/reels.mjs', 'REELS')) add('pancho', r.id, r.title);
  // storyboards and ideas: nothing rendered
  for (const h of await maybe(() => json('reels/crying-hook/hooks.json'))) add('ugc-demo', 'storyboard-crying-' + h.id, h.hook, {idea: true, from: 'reels/crying-hook (storyboard del 22/10)'});
  const studio = (dir, f, type) => maybe(() => { const a = json(`studio/${dir}/${f}`); for (const i of a) add(type(i), `studio:${i.id}`, i.nombre ?? i.titulo, {idea: true, from: `studio/${dir}/${f}`, sirve: i.sirve, voteId: dir === 'pancho' ? 'pancho:' + i.id : i.id, hook: txt(i.hook?.texto ?? i.hook?.dicho)}); return []; });
  for (const f of fs.readdirSync(D('studio/pancho')).filter(f => f.endsWith('.json')))
    await studio('pancho', f, i => ({'ugc-demo.json': 'ugc-demo', 'ugc-valor.json': 'ugc-value', 'carruseles.json': 'carousel-value'}[f] ?? (f.startsWith('ugc-') ? 'idea' : 'pancho')));
  for (const f of fs.readdirSync(D('studio/ideas')).filter(f => f.endsWith('.json'))) await studio('ideas', f, () => 'idea');
  return {pieces: out, errors: [...maybe.errors]};
}

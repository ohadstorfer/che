// Posta Studio: the local database and the maths behind "x lo usual". Everything lives in data/ (not in git).
import {DatabaseSync} from 'node:sqlite';
import fs from 'node:fs';

export const DIR = new URL('./data/', import.meta.url).pathname;
export const CARDS = new URL('./cards/', import.meta.url).pathname;
for (const d of [DIR, CARDS]) fs.mkdirSync(d, {recursive: true});
export const FOUND = DIR + 'found.json';
/** accounts.json (chosen by hand) plus the TikTok accounts discover.mjs found: {handle: {grp, at, out?}}. */
export function accounts() {
  const a = JSON.parse(fs.readFileSync(new URL('./accounts.json', import.meta.url), 'utf8')), known = new Set(Object.values(a.tiktok).flat());
  const found = fs.existsSync(FOUND) ? JSON.parse(fs.readFileSync(FOUND, 'utf8')) : {};
  for (const [h, f] of Object.entries(found)) if (!f.out && !known.has(h)) (a.tiktok[f.grp] ??= []).push(h);
  return a;
}
/** The accounts worth reading every day: the ones with the most finds lately, what is taking off counting triple. At most `n`. */
export function keyAccounts(posts, n = 30, now = Date.now() / 1000) {
  const s = new Map();
  for (const p of posts) if (p.x >= RULES.collect && p.views >= RULES.minViews && !p.boost && now - p.published < 60 * DAY) {
    const k = `${p.platform}/${p.handle}`; s.set(k, (s.get(k) ?? 0) + (now - p.published < 10 * DAY ? 3 : 1));
  }
  return [...s].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).slice(0, n).map(([k]) => k);
}
export function env(name) {
  const file = new URL('../../.env', import.meta.url);
  const line = fs.existsSync(file) && fs.readFileSync(file, 'utf8').split('\n').find(l => l.startsWith(name + '='));
  return line ? line.slice(name.length + 1).replace(/^"|"$/g, '') : process.env[name];
}

/** Opens the database, creating what is missing. Pass ':memory:' in tests. */
export function open(file = DIR + 'studio.db') {
  const db = new DatabaseSync(file);
  db.exec(`pragma journal_mode = wal; pragma busy_timeout = 5000;
    create table if not exists posts (
      platform text, id text, handle text, grp text, own integer default 0, url text, title text, published integer, duration real,
      photo integer default 0, views integer, likes integer, comments integer, shares integer, saves integer, reach integer,
      avg_watch real, kind text, item text, seen integer, primary key (platform, id));
    create table if not exists snaps (platform text, id text, at integer, views integer, likes integer, shares integer, saves integer, primary key (platform, id, at));
    create table if not exists runs (what text, at integer, ok integer, note text);
    create table if not exists votes (id text primary key, vote integer, why text, at integer);
    create table if not exists ideas (id integer primary key, post text, title text, note text, status text default 'idea', at integer);`);
  const have = new Set(db.prepare('pragma table_info(posts)').all().map(c => c.name));
  for (const c of ['cover', 'sound']) if (!have.has(c)) db.exec(`alter table posts add column ${c} text`); // cover: address of the picture (dies in days); sound: the track's name
  return db;
}

const COLS = ['platform', 'id', 'handle', 'grp', 'own', 'url', 'title', 'published', 'duration', 'photo', 'views', 'likes', 'comments', 'shares', 'saves', 'reach', 'avg_watch', 'kind', 'item', 'seen', 'cover', 'sound'];
/** Adds or updates one post; a value that comes empty never wipes the one already kept. `snap` keeps its numbers of the day. */
export function save(db, post, snap = false) {
  const p = {seen: Math.floor(Date.now() / 1000), ...post};
  const cols = COLS.filter(c => p[c] !== undefined && p[c] !== null);
  db.prepare(`insert into posts (${cols.join(',')}) values (${cols.map(() => '?').join(',')})
    on conflict (platform, id) do update set ${cols.filter(c => c !== 'platform' && c !== 'id').map(c => `${c}=excluded.${c}`).join(',')}`).run(...cols.map(c => p[c]));
  if (snap && p.views != null) db.prepare('insert or replace into snaps values (?,?,?,?,?,?,?)').run(p.platform, p.id, Math.floor(p.seen / 86400) * 86400, p.views, p.likes ?? null, p.shares ?? null, p.saves ?? null);
}

export const median = list => {
  const v = list.filter(x => x != null && Number.isFinite(x)).sort((a, b) => a - b);
  return v.length ? (v[(v.length - 1) >> 1] + v[v.length >> 1]) / 2 : null;
};

const DAY = 86400;
// The rules (docs/viralidad.md has the why):
export const RULES = {window: 20, minBase: 10, matureDays: 3, collect: 3, analyse: 5, minViews: 5000, boost: 0.2, flat: 0.35, floor: 3000};

/**
 * Scores the posts of ONE account. Each is compared with the median views of the 20 posts of the same account and the same
 * format (video or photos) published closest to it, itself and the ones under 3 days old left out. Fewer than 10 → no score.
 * Adds: x, baseViews, baseN, early, boost (far fewer likes, or far fewer shares and saves, per view than usual: maybe paid), and the ratios against the
 * account's own usual (r.shares = 3 means three times its usual shares per view).
 */
export function score(posts, now = Date.now() / 1000) {
  const rate = (p, k) => p.views > 0 && p[k] != null ? p[k] / p.views : null;
  return posts.map(p => {
    const early = now - p.published < RULES.matureDays * DAY;
    const base = posts.filter(o => o !== p && !!o.photo === !!p.photo && o.views > 0 && now - o.published >= RULES.matureDays * DAY)
      .sort((a, b) => Math.abs(a.published - p.published) - Math.abs(b.published - p.published)).slice(0, RULES.window);
    if (base.length < RULES.minBase || p.views == null) return {...p, early, x: null, baseN: base.length, r: {}};
    const baseViews = median(base.map(o => o.views));
    const r = Object.fromEntries(['likes', 'comments', 'shares', 'saves'].map(k => {
      const usual = median(base.map(o => rate(o, k))), mine = rate(p, k);
      return [k, usual && mine != null ? mine / usual : null];
    }));
    return {...p, early, baseN: base.length, baseViews, x: p.views / baseViews, r, boost: (r.likes != null && r.likes < RULES.boost) || (r.shares != null && r.saves != null && r.shares < RULES.flat && r.saves < RULES.flat)};
  });
}

/** Every post in the database, scored inside its own account. */
export function scored(db, {own = false} = {}) {
  const groups = new Map();
  for (const p of db.prepare('select * from posts where own = ? and published is not null').all(own ? 1 : 0)) {
    const key = p.platform + '/' + p.handle;
    groups.set(key, [...(groups.get(key) ?? []), p]);
  }
  return [...groups.values()].flatMap(list => score(list));
}

/** The radar's finds: mature, over the cut, with enough views that the multiple isn't noise. Best first. */
export const outliers = (db, cut = RULES.collect) => scored(db).filter(p => p.x >= cut && !p.early && p.views >= RULES.minViews).sort((a, b) => damped(b) - damped(a));

/** Views a day: measured between the last two days we read it, or, with one reading only, the average since it went up. */
export function speed(snaps, p) {
  const [a, b] = snaps.slice(-2);
  if (b && b.at > a.at) return {perDay: (b.views - a.views) / ((b.at - a.at) / DAY), medido: true};
  return {perDay: p.views / Math.max(1, (p.seen - p.published) / DAY), medido: false};
}

/**
 * What is taking off now: posts under 10 days old that already beat `cut` times the account's usual, best first. A post that keeps
 * growing has more views tomorrow, so this is a floor. Under 3 days counts too (the radar proper waits), that's the point.
 */
export const rising = (db, cut = 3, now = Date.now() / 1000) => scored(db).filter(p => p.x >= cut && now - p.published < 10 * DAY && p.views >= RULES.minViews && !p.boost)
  .map(p => ({...p, ...speed(db.prepare('select at, views from snaps where platform = ? and id = ? order by at').all(p.platform, p.id), p)})).sort((a, b) => damped(b) - damped(a));

/** Normal posts (0.5x–1.5x) of the same account and format, the closest in time: what an outlier is read against. */
export const controls = (list, post, n = 2) => list.filter(o => o.platform === post.platform && o.handle === post.handle && !!o.photo === !!post.photo && o.x >= 0.5 && o.x <= 1.5 && !o.early)
  .sort((a, b) => Math.abs(a.published - post.published) - Math.abs(b.published - post.published)).slice(0, n);

/** For ranking only: the multiple with a floor under the baseline, so an account that usually gets 50 views can't top the list. */
export const damped = p => p.views / Math.max(p.baseViews, RULES.floor);

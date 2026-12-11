// usage: node collect.mjs own | radar [handle | --stale] | all   (--stale: only what was not read in the last 5 days)
//   own    our posts: TikTok (public page + Buffer's watch time), YouTube (Data API), Instagram and Facebook (only with
//          META_TOKEN in ../../.env: a system user token that can read insights; not tried yet), each tied to its kind and item in social_posts
//   radar  the last 40 posts of every account in accounts.json. TikTok through yt-dlp (no account, no key), YouTube through
//          the Data API, Instagram through Business Discovery (needs META_TOKEN)
// Only public numbers; nothing is posted anywhere. An account that fails is reported and skipped.
import {execFile} from 'node:child_process';
import {promisify} from 'node:util';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {DIR, RULES, accounts, controls, env, open, save, score} from './lib.mjs';

const run = promisify(execFile), sec = t => Math.floor(new Date(t).getTime() / 1000);
const GRAPH = 'https://graph.facebook.com/v27.0';

export async function tiktok(handle, n = 40) {
  const {stdout} = await run('yt-dlp', ['--socket-timeout', '20', '--flat-playlist', '--playlist-end', String(n), '-J', `https://www.tiktok.com/@${handle}`], {maxBuffer: 64 << 20, timeout: 180_000});
  return (JSON.parse(stdout).entries ?? []).map(e => ({
    platform: 'tiktok', id: e.id, handle, url: e.url, title: e.title ?? '', published: e.timestamp, duration: e.duration || null, photo: /\/photo\//.test(e.url) || !e.duration ? 1 : 0,
    views: e.view_count, likes: e.like_count, comments: e.comment_count, shares: e.repost_count, saves: e.save_count,
    cover: e.thumbnails?.find(t => t.id === 'originCover')?.url ?? e.thumbnails?.[0]?.url, sound: e.track ? `${e.track} — ${(e.artists ?? []).join(', ')}` : undefined,
  }));
}

let ytToken;
export async function yt(what, params) {
  ytToken ??= (async () => {
    const r = await fetch('https://oauth2.googleapis.com/token', {method: 'POST', body: new URLSearchParams({client_id: env('YT_CLIENT_ID'), client_secret: env('YT_CLIENT_SECRET'), refresh_token: env('YT_REFRESH_TOKEN'), grant_type: 'refresh_token'})});
    const t = await r.json(); if (!t.access_token) throw new Error('YouTube token: ' + (t.error_description ?? t.error)); return t.access_token;
  })();
  const r = await fetch(`https://www.googleapis.com/youtube/v3/${what}?` + new URLSearchParams(params), {headers: {authorization: 'Bearer ' + await ytToken}});
  const j = await r.json(); if (j.error) throw new Error(j.error.message); return j;
}
const iso = d => { const [, h, m, s] = /PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/.exec(d) ?? []; return (+h || 0) * 3600 + (+m || 0) * 60 + (+s || 0); };

/** The last Shorts (3 minutes or less) of a channel: a handle or a UC… id. */
export async function youtube(channel, n = 100, name = channel) {
  const who = /^UC/.test(channel) ? {id: channel} : {forHandle: '@' + channel};
  const ch = (await yt('channels', {part: 'contentDetails', ...who})).items?.[0];
  if (!ch) throw new Error('no such channel');
  const ids = []; let pageToken = '';
  while (ids.length < n) {
    const p = await yt('playlistItems', {part: 'contentDetails', playlistId: ch.contentDetails.relatedPlaylists.uploads, maxResults: 50, ...(pageToken && {pageToken})});
    ids.push(...p.items.map(i => i.contentDetails.videoId)); pageToken = p.nextPageToken; if (!pageToken) break;
  }
  const out = [];
  for (let i = 0; i < ids.length; i += 50) for (const v of (await yt('videos', {part: 'snippet,statistics,contentDetails,status', id: ids.slice(i, i + 50).join(',')})).items) {
    const duration = iso(v.contentDetails.duration);
    if (duration > 180 || v.status.privacyStatus !== 'public') continue;
    out.push({platform: 'youtube', id: v.id, handle: name, url: `https://www.youtube.com/shorts/${v.id}`, title: v.snippet.title, published: sec(v.snippet.publishedAt), duration,
      views: +v.statistics.viewCount || 0, likes: v.statistics.likeCount == null ? null : +v.statistics.likeCount, comments: v.statistics.commentCount == null ? null : +v.statistics.commentCount, cover: `https://i.ytimg.com/vi/${v.id}/oar2.jpg`});
  }
  return out;
}

let metaIds;
/** Posta's page and its Instagram account, from META_TOKEN alone. */
const meta = () => metaIds ??= (async () => {
  const j = await (await fetch(`${GRAPH}/me/accounts?` + new URLSearchParams({fields: 'id,name,access_token,instagram_business_account{id}', access_token: env('META_TOKEN')}))).json();
  if (j.error) throw new Error(j.error.message);
  const page = j.data.find(p => /posta/i.test(p.name)); if (!page) throw new Error('el token no ve la página de Posta');
  return {page: page.id, token: page.access_token, ig: page.instagram_business_account?.id};
})();
async function graph(p, params) {
  const r = await fetch(`${GRAPH}/${p}?` + new URLSearchParams({...params, access_token: (await meta()).token}));
  const j = await r.json(); if (j.error) throw new Error(j.error.message); return j;
}
const igPost = (m, handle) => ({platform: 'instagram', id: m.id, handle, url: m.permalink, title: m.caption ?? '', published: sec(m.timestamp), photo: m.media_type === 'VIDEO' ? 0 : 1,
  views: m.view_count, likes: m.like_count, comments: m.comments_count});
/** A professional account's public posts. */
export async function instagram(handle) {
  const f = `business_discovery.username(${handle}){media.limit(50){id,caption,media_type,like_count,comments_count,view_count,timestamp,permalink}}`;
  return ((await graph((await meta()).ig, {fields: f})).business_discovery.media?.data ?? []).map(m => igPost(m, handle));
}
async function ownInstagram() {
  const list = (await graph((await meta()).ig + '/media', {fields: 'id,caption,media_type,like_count,comments_count,timestamp,permalink', limit: 100})).data, out = [];
  for (const m of list) {
    const reel = m.media_type === 'VIDEO';
    const ins = await graph(m.id + '/insights', {metric: ['views', 'reach', 'saved', 'shares', ...(reel ? ['ig_reels_avg_watch_time'] : [])].join(',')});
    const v = k => ins.data.find(d => d.name === k)?.values?.[0]?.value;
    out.push({...igPost(m, 'postaspanish'), views: v('views'), reach: v('reach'), saves: v('saved'), shares: v('shares'), avg_watch: v('ig_reels_avg_watch_time') == null ? null : v('ig_reels_avg_watch_time') / 1000});
  }
  return out;
}
async function ownFacebook() {
  const list = (await graph((await meta()).page + '/published_posts', {fields: 'id,message,created_time,permalink_url,shares,likes.summary(true).limit(0),comments.summary(true).limit(0),insights.metric(post_impressions_unique)', limit: 100})).data;
  return list.map(m => ({platform: 'facebook', id: m.id, handle: 'postaspanish', url: m.permalink_url, title: m.message ?? '', published: sec(m.created_time), photo: 0,
    views: m.insights?.data?.[0]?.values?.[0]?.value, likes: m.likes?.summary?.total_count, comments: m.comments?.summary?.total_count, shares: m.shares?.count ?? 0}));
}

/** Buffer's sent posts: watch time and reach on TikTok, impressions on X. */
async function buffer() {
  const out = []; let after = null;
  do {
    const r = await fetch('https://api.buffer.com', {method: 'POST', headers: {authorization: 'Bearer ' + env('BUFFER_KEY'), 'content-type': 'application/json'}, body: JSON.stringify({
      query: 'query($i:PostsInput!,$a:String){posts(input:$i,first:100,after:$a){pageInfo{hasNextPage endCursor} edges{node{id dueAt channelService externalLink text metrics{name value}}}}}',
      variables: {i: {organizationId: '6ad7dee2eccf2c87113899a3', filter: {status: ['sent']}}, a: after}})});
    const j = await r.json(); if (j.errors) throw new Error('Buffer: ' + j.errors[0].message);
    out.push(...j.data.posts.edges.map(e => e.node)); after = j.data.posts.pageInfo.hasNextPage ? j.data.posts.pageInfo.endCursor : null;
  } while (after);
  return out.map(n => ({...n, m: Object.fromEntries((n.metrics ?? []).map(x => [x.name, x.value])), vid: /(?:video|photo|shorts|status)\/([\w-]+)/.exec(n.externalLink ?? '')?.[1]}));
}

/** social_posts ⋈ social_items, read-only, through the linked Supabase CLI. */
async function plan() {
  const file = path.join(os.tmpdir(), 'studio-plan.sql');
  fs.writeFileSync(file, `select coalesce(json_agg(json_build_object('b',p.buffer_post_id,'i',p.item_id,'k',i.kind)),'[]') j from social_posts p join social_items i on i.id=p.item_id`);
  const {stdout} = await run('npx', ['--yes', 'supabase@2', 'db', 'query', '--linked', '-o', 'json', '-f', file], {cwd: new URL('../../', import.meta.url).pathname, maxBuffer: 64 << 20, timeout: 120_000});
  // Inside Claude the CLI answers {rows: [...]}; on its own, the bare [...]. A notice may follow either.
  const from = stdout.search(/[[{]/), end = Math.max(stdout.lastIndexOf(']'), stdout.lastIndexOf('}'));
  const out = JSON.parse(stdout.slice(from, end + 1)), j = (Array.isArray(out) ? out : out.rows)[0].j;
  return new Map((typeof j === 'string' ? JSON.parse(j) : j).map(x => [x.b.replace(/^ig:/, ''), x]));
}

/** Keeps a small copy of the opening picture of this account's finds (3x or more) and of 2 normal posts for each; TikTok's addresses die in days. */
export async function covers(db, platform, handle) {
  const list = score(db.prepare('select * from posts where own = 0 and platform = ? and handle = ? and published is not null').all(platform, handle));
  const finds = list.filter(p => p.x >= RULES.collect && p.views >= RULES.minViews), want = new Map();
  for (const p of finds) for (const o of [p, ...controls(list, p)]) want.set(o.id, o);
  fs.mkdirSync(DIR + 'covers', {recursive: true});
  for (const p of want.values()) {
    const f = `${DIR}covers/${platform}-${p.id}.jpg`;
    if (fs.existsSync(f) || !/^https:\/\/([\w-]+\.)*(tiktokcdn(-\w+)?\.com|ytimg\.com)\//.test(p.cover ?? '')) continue;
    const r = await fetch(p.cover, {signal: AbortSignal.timeout(15_000)}).catch(() => null);
    if (!r?.ok) continue;
    fs.writeFileSync(f + '.tmp', Buffer.from(await r.arrayBuffer()));
    await run('sips', ['-s', 'format', 'jpeg', '-s', 'formatOptions', '70', '--resampleWidth', '300', f + '.tmp', '--out', f]).catch(() => {});
    fs.rmSync(f + '.tmp', {force: true});
  }
}

export const log = (db, what, ok, note) => { db.prepare('insert into runs values (?,?,?,?)').run(what, Math.floor(Date.now() / 1000), ok ? 1 : 0, note); console.log(ok ? '✓' : '✗', what, note); };
export async function step(db, what, fn) { try { log(db, what, true, await fn().catch(async () => { await new Promise(r => setTimeout(r, 20_000)); return fn(); })); } catch (e) { // one more go: the network drops
  log(db, what, false, String(e.message).split('\n').filter(Boolean).at(-1).slice(0, 240)); } }

export async function collectOwn(db) {
  const own = accounts().own;
  let items = new Map(), sent = [];
  await step(db, 'plan', async () => { items = await plan(); return `${items.size} publicaciones en social_posts`; });
  await step(db, 'own buffer', async () => { sent = await buffer(); return `${sent.length} posteos`; });
  const byVid = new Map(sent.filter(s => s.vid).map(s => [s.vid, s]));
  const tie = p => { const s = byVid.get(p.id), it = items.get(s?.id ?? p.id) ?? items.get(p.id.split('_')[1]); return {...p, own: 1, handle: 'postaspanish', kind: it?.k, item: it?.i, reach: p.reach ?? s?.m.Reach, avg_watch: p.avg_watch ?? (s?.m['Avg. Watch Time (sec)'] || null)}; };
  const put = list => { for (const p of list) save(db, tie(p), true); return `${list.length} posteos`; };
  await step(db, 'own tiktok', async () => put(await tiktok(own.tiktok, 300)));
  await step(db, 'own youtube', async () => put(await youtube(own.youtube, 300)));
  await step(db, 'own x', async () => put(sent.filter(s => s.channelService === 'twitter' && s.vid).map(s => ({platform: 'x', id: s.vid, url: s.externalLink, title: s.text, published: sec(s.dueAt), photo: 0, views: s.m.Impressions, likes: s.m.Reactions, comments: s.m.Comments, shares: s.m.Reposts}))));
  if (!env('META_TOKEN')) return log(db, 'own meta', false, 'falta META_TOKEN en .env: Instagram y Facebook quedan sin medir');
  await step(db, 'own instagram', async () => put(await ownInstagram()));
  await step(db, 'own facebook', async () => put(await ownFacebook()));
}

export async function collectRadar(db, only) {
  const acc = accounts(), fetchers = {tiktok, youtube, instagram}, jobs = [];
  const fresh = new Set(db.prepare("select distinct what from runs where ok = 1 and at > ? and what like 'radar %'").all(Math.floor(Date.now() / 1000) - 5 * 86400).map(r => r.what.slice(6)));
  for (const platform of Object.keys(fetchers)) for (const [grp, handles] of Object.entries(acc[platform])) for (const h of handles) {
    if (only === '--stale' ? fresh.has(`${platform}/${h}`) : only && h !== only) continue;
    if (platform === 'instagram' && !env('META_TOKEN')) continue;
    jobs.push(() => step(db, `radar ${platform}/${h}`, async () => { const list = await fetchers[platform](h); for (const p of list) save(db, {...p, grp}, true); await covers(db, platform, h); return `${list.length} posteos`; }));
  }
  if (!env('META_TOKEN') && !only) log(db, 'radar instagram', false, 'falta META_TOKEN en .env');
  // One at a time with a breath between: TikTok answers 429 when it is asked faster.
  for (const j of jobs) { await j(); await new Promise(r => setTimeout(r, 4000)); }
}

if (process.argv[1] === new URL(import.meta.url).pathname) {
  const [what, only] = process.argv.slice(2), db = open();
  if (!['own', 'radar', 'all'].includes(what)) { console.error('usage: node collect.mjs own | radar [handle] | all'); process.exit(1); }
  if (what !== 'radar') await collectOwn(db);
  if (what !== 'own') await collectRadar(db, only);
}

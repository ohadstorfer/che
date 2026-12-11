// usage: node discover.mjs [youtube|tiktok]   → what is doing well by topic instead of by account (topics.json). Meant for once a week.
//   tiktok   the public topic pages (tiktok.com/discover/…), opened logged out: new accounts behind videos with 10,000 likes or more, at
//            most 12 a week, go to data/found.json and are read from then on. Four weeks without a find and they leave.
//   youtube  Shorts that beat their channel.
//   For each search in topics.json (100 quota units each, of 10,000 a day): the most viewed Shorts of the last 120 days. Each new
//   channel behind them is then read like any radar account, so its posts get their "x" and their opening picture.
//   A channel stays only if 3 of every 10 of its Shorts are about languages, countries or Argentina.
import fs from 'node:fs';
import {execFile} from 'node:child_process';
import {promisify} from 'node:util';
import {FOUND, RULES, accounts, open, save, score} from './lib.mjs';
import {covers, step, tiktok, youtube, yt} from './collect.mjs';

const NOISE = /world cup|mundial|fifa|fútbol|futbol|football|gol\b|goal|messi|fortnite|minecraft|roblox|anime|ishowspeed|soccer|episod|trailer|lyrics/i;
const OURS = /spanish|español|argentin|latin[oa]|language|accent|pronounce|translat|bilingual|gring|yan(k|qu)|extranjer|foreigner|culture|cultural|countr(y|ies)|italian|french|german|japanese|english|uruguay|méxic|mexic|buenos aires|america(n|s)\b/i, KIDS = /kids|nursery|baby|cartoon|muslim|toddler/i;
const topics = JSON.parse(fs.readFileSync(new URL('./topics.json', import.meta.url), 'utf8'));
const db = open(), since = new Date(Date.now() - 120 * 86400e3).toISOString(), channels = new Map();
if (process.argv[2] !== 'tiktok') { for (const [grp, list] of Object.entries(topics.youtube)) for (const q of list) await step(db, `buscar ${q}`, async () => {
  const found = (await yt('search', {part: 'snippet', q, type: 'video', videoDuration: 'short', order: 'viewCount', publishedAfter: since, maxResults: 50})).items;
  if (!found.length) return 'nada';
  const videos = (await yt('videos', {part: 'snippet,statistics', id: found.map(f => f.id.videoId).join(',')})).items.filter(v => +v.statistics.viewCount >= 20_000 && !NOISE.test(v.snippet.title + v.snippet.channelTitle));
  for (const v of videos.slice(0, 8)) if (!channels.has(v.snippet.channelId)) channels.set(v.snippet.channelId, {grp, name: v.snippet.channelTitle});
  return `${videos.length} Shorts`;
});
for (const [id, {grp, name}] of channels) await step(db, `radar youtube/${name}`, async () => {
  const list = await youtube(id, 50, name);
  if (KIDS.test(name) || list.filter(p => KIDS.test(p.title)).length > list.length * 0.1 || list.filter(p => OURS.test(p.title) && !NOISE.test(p.title)).length < list.length * 0.3) return 'no es de lo nuestro: afuera';
  for (const p of list) save(db, {...p, grp}, true); await covers(db, 'youtube', name); return `${list.length} Shorts`;
});
}

const CHROME = new URL('../node_modules/.remotion/chrome-headless-shell/mac-arm64/chrome-headless-shell-mac-arm64/chrome-headless-shell', import.meta.url).pathname;
/** "99.4K" → 99400 */
const count = t => +t.replace(/[KM]/, '') * (t.endsWith('M') ? 1e6 : t.endsWith('K') ? 1e3 : 1);
export const behind = dom => [...dom.matchAll(/alt="([\d.]+[KM]?) Likes[^"]*?TikTok video from [^"]*?\(@([\w.]+)\):\s*&quot;([^"]*)/g)].map(m => ({likes: count(m[1]), handle: m[2], title: m[3]}));
if (process.argv[2] !== 'youtube') {
  const found = fs.existsSync(FOUND) ? JSON.parse(fs.readFileSync(FOUND, 'utf8')) : {}, known = new Set([...Object.values(accounts().tiktok).flat(), ...Object.keys(found), accounts().own.tiktok]), seen = new Map(), now = Math.floor(Date.now() / 1000);
  for (const [grp, list] of Object.entries(topics.tiktok)) for (const t of list) await step(db, `tema ${t}`, async () => {
    const {stdout} = await promisify(execFile)(CHROME, ['--headless', '--disable-gpu', '--virtual-time-budget=15000', '--dump-dom', `https://www.tiktok.com/discover/${t}?lang=en`], {timeout: 60_000, maxBuffer: 32 << 20});
    const list = behind(stdout).filter(v => v.likes >= 10_000 && !NOISE.test(v.title) && !known.has(v.handle));
    for (const v of list) if (!seen.has(v.handle) || seen.get(v.handle).likes < v.likes) seen.set(v.handle, {...v, grp});
    await new Promise(r => setTimeout(r, 4000)); return `${list.length} videos de cuentas nuevas`;
  });
  for (const {handle, grp} of [...seen.values()].sort((a, b) => b.likes - a.likes).slice(0, 12)) await step(db, `radar tiktok/${handle}`, async () => {
    const list = await tiktok(handle); await new Promise(r => setTimeout(r, 4000));
    found[handle] = {grp, at: now};
    if (list.filter(p => OURS.test(p.title) && !NOISE.test(p.title)).length < list.length * 0.2) { found[handle].out = 'no es de lo nuestro'; return found[handle].out; }
    for (const p of list) save(db, {...p, grp}, true); await covers(db, 'tiktok', handle); return `${list.length} posteos, nueva`;
  });
  for (const [h, f] of Object.entries(found)) if (!f.out && now - f.at > 28 * 86400) {
    const finds = score(db.prepare("select * from posts where platform = 'tiktok' and handle = ?").all(h)).filter(p => p.x >= RULES.collect && p.views >= RULES.minViews && now - p.published < 60 * 86400);
    if (!finds.length) f.out = 'sin nada en 60 días';
  }
  fs.writeFileSync(FOUND, JSON.stringify(found, null, 1));
}

// usage: node daily.mjs   → what launchd runs every morning (install-daily.sh): our numbers, the 30 key accounts, and on Mondays everything:
//   the whole radar, new accounts by topic, what people ask, and the new openings to read. Nothing is posted and nothing is paid.
import {spawnSync} from 'node:child_process';
import {accounts, keyAccounts, open, save, scored} from './lib.mjs';
import {collectOwn, covers, step, tiktok, youtube, instagram} from './collect.mjs';

const db = open(), acc = accounts(), here = new URL('.', import.meta.url).pathname;
const grpOf = new Map(db.prepare('select distinct platform || \'/\' || handle k, grp from posts where own = 0').all().map(r => [r.k, r.grp]));
const listed = new Set(Object.entries(acc).filter(([k]) => k !== 'own').flatMap(([p, g]) => Object.values(g).flat().map(h => `${p}/${h}`)));
console.log(new Date().toLocaleString('es-AR'));
await collectOwn(db);
for (const k of keyAccounts(scored(db))) {
  const [platform, handle] = [k.slice(0, k.indexOf('/')), k.slice(k.indexOf('/') + 1)];
  if (!listed.has(k)) continue; // a channel found by topic is read again by the Monday search
  await step(db, `radar ${k}`, async () => { const list = await {tiktok, youtube, instagram}[platform](handle, 20); for (const p of list) save(db, {...p, grp: grpOf.get(k)}, true); await covers(db, platform, handle); return `${list.length} posteos`; });
  await new Promise(r => setTimeout(r, 4000));
}
if (new Date().getDay() === 1) for (const argv of [['collect.mjs', 'radar', '--stale'], ['discover.mjs'], ['signals.mjs'], ['bank.mjs', 'prepare', '100']]) spawnSync(process.execPath, ['--no-warnings', ...argv], {cwd: here, stdio: 'inherit'});

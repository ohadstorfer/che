// Reads the outside sources of the content inventory and keeps a copy in data/ (not in git). READ-ONLY: nothing here posts, queues or deletes.
//   node sources.mjs     reads everything now: our database (social_items/posts/plan), Buffer, the S3 library, YouTube long videos
// A source that fails keeps its last copy, and the page shows how old it is and why it failed.
import {execFile} from 'node:child_process';
import {promisify} from 'node:util';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {s3Files} from '../library.mjs';

const run = promisify(execFile);
const HERE = new URL('.', import.meta.url).pathname;
export const DATA = HERE + 'data/';
const ORG = '6ad7dee2eccf2c87113899a3';
const SQL = `select json_build_object(
 'items',(select json_agg(json_build_object('id',id,'kind',kind,'title',title,'active',active,'media',media)) from social_items),
 'posts',(select json_agg(json_build_object('c',channel,'at',due_at,'i',item_id,'b',buffer_post_id)) from social_posts),
 'plan',(select json_agg(json_build_object('d',day,'k',kind,'i',item_id)) from social_plan where day>=(now() at time zone 'America/Argentina/Buenos_Aires')::date)) j`;

/** BUFFER_KEY from the environment, ../../.env or the export line in ~/.zshrc (never printed). */
function bufferKey() {
  if (process.env.BUFFER_KEY) return process.env.BUFFER_KEY;
  for (const f of [HERE + '../../.env', os.homedir() + '/.zshrc']) {
    const m = fs.existsSync(f) && fs.readFileSync(f, 'utf8').match(/^(?:export )?BUFFER_KEY=["']?([^"'\s]+)/m);
    if (m) return m[1];
  }
  throw new Error('falta BUFFER_KEY');
}
async function db() {
  const file = path.join(os.tmpdir(), 'content-inventory.sql');
  fs.writeFileSync(file, SQL);
  const {stdout} = await run('npx', ['--yes', 'supabase@2', 'db', 'query', '--linked', '-o', 'json', '-f', file], {cwd: HERE + '../../', maxBuffer: 64 << 20, timeout: 120_000});
  const from = stdout.search(/[[{]/), end = Math.max(stdout.lastIndexOf(']'), stdout.lastIndexOf('}'));
  const out = JSON.parse(stdout.slice(from, end + 1)), j = (Array.isArray(out) ? out : out.rows)[0].j;
  return typeof j === 'string' ? JSON.parse(j) : j;
}
async function buffer() {
  const key = bufferKey(), posts = []; let after = null;
  do {
    const r = await fetch('https://api.buffer.com', {method: 'POST', headers: {authorization: 'Bearer ' + key, 'content-type': 'application/json'}, body: JSON.stringify({
      query: 'query($i:PostsInput!,$a:String){posts(input:$i,first:100,after:$a){edges{node{id status dueAt sentAt channelService externalLink error{message} text assets{source}}} pageInfo{hasNextPage endCursor}}}',
      variables: {a: after, i: {organizationId: ORG, filter: {status: ['scheduled', 'sending', 'sent', 'error']}, sort: [{field: 'dueAt', direction: 'desc'}]}}})});
    const j = await r.json(); if (j.errors || !j.data) throw new Error('Buffer: ' + (j.errors?.[0]?.message ?? r.status));
    posts.push(...j.data.posts.edges.map(({node: n}) => ({id: n.id, st: n.status, at: n.dueAt, c: n.channelService, link: n.externalLink, err: n.error?.message, text: n.text?.split('\n')[0].slice(0, 90), media: n.assets?.[0]?.source})));
    after = j.data.posts.pageInfo.hasNextPage ? j.data.posts.pageInfo.endCursor : null;
  } while (after);
  return posts;
}
/** Is each uploaded long video public? oEmbed answers 200 only for a video anyone can open. */
async function youtube() {
  const up = JSON.parse(fs.readFileSync(HERE + '../src/yt/uploaded.json', 'utf8'));
  return Object.fromEntries(await Promise.all(Object.entries(up).map(async ([id, u]) =>
    [id, {videoId: u.videoId, publishAt: u.publishAt, code: (await fetch(`https://www.youtube.com/oembed?format=json&url=https://www.youtube.com/watch?v=${u.videoId}`)).status}])));
}
const ALL = {db, buffer, s3: async () => Object.fromEntries(await s3Files()), youtube};

export const read = name => { try { return JSON.parse(fs.readFileSync(`${DATA}${name}.json`, 'utf8')); } catch { return null; } };
export async function refresh() {
  fs.mkdirSync(DATA, {recursive: true});
  await Promise.all(Object.entries(ALL).map(async ([name, get]) => {
    const old = read(name);
    let next;
    try { next = {at: Date.now(), data: await get()}; }
    catch (e) { next = {...(old ?? {at: null, data: null}), error: String(e.stderr || e.message).slice(0, 200), failedAt: Date.now()}; }
    fs.writeFileSync(`${DATA}${name}.json`, JSON.stringify(next));
  }));
}
if (import.meta.url === `file://${process.argv[1]}`) {
  await refresh();
  for (const n of Object.keys(ALL)) { const s = read(n); console.log(n, s.error ? 'ERROR ' + s.error : 'ok'); }
}

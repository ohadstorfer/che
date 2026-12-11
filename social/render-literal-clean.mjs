// Literal reels without our cumbia (2026-12-07), so a real song can be mixed under them (music-mix.mjs).
//   node render-literal-clean.mjs literal-01 literal-03 …   → out/literal-clean/<id>.mp4
import {bundle} from '@remotion/bundler';
import {renderMedia, selectComposition} from '@remotion/renderer';
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path';
import {LITERAL} from './src/literal/reels.mjs';
const ids = process.argv.slice(2);
// Only what the reel needs goes into the bundle, not all of public/ (it is gigabytes).
const pub = fs.mkdtempSync(path.join(os.tmpdir(), 'literal-public-'));
const link = (from, to) => { fs.mkdirSync(path.dirname(to), {recursive: true}); fs.linkSync(from, to); };
const tree = rel => { for (const e of fs.readdirSync('public/' + rel, {withFileTypes: true})) e.isDirectory() ? tree(rel + '/' + e.name) : link(path.resolve(`public/${rel}/${e.name}`), `${pub}/${rel}/${e.name}`); };
for (const d of ['pancho', 'vo/literal', 'fonts']) tree(d);
for (const f of ['sfx/tick.wav', 'sfx/whoosh.wav']) link(path.resolve('public/' + f), `${pub}/${f}`);
const serveUrl = await bundle({entryPoint: path.resolve('src/index.ts'), publicDir: pub});
fs.mkdirSync('out/literal-clean', {recursive: true});
try {
  for (const id of ids) {
    const reel = LITERAL.find(r => r.id === id); if (!reel) throw new Error('no reel ' + id);
    const inputProps = {reel: {...reel, silent: true}};
    const composition = await selectComposition({serveUrl, id, inputProps});
    await renderMedia({composition, serveUrl, codec: 'h264', inputProps, outputLocation: `out/literal-clean/${id}.mp4`});
    console.log('done', id);
  }
} finally { fs.rmSync(serveUrl, {recursive: true, force: true}); fs.rmSync(pub, {recursive: true, force: true}); }

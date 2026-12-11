// node src/claude-hook/render.mjs [--stills]  → out/claude-hook/*.mp4 (+ frame pngs)
import path from 'node:path';
import fs from 'node:fs';
import {bundle} from '@remotion/bundler';
import {renderMedia, renderStill, selectComposition} from '@remotion/renderer';

const ids = ['claude-hook-01-bed-cringe', 'claude-hook-02-car-facepalm', 'claude-hook-03-couch-confused'];
const stillsOnly = process.argv.includes('--stills');
const pub = fs.mkdtempSync(path.join(process.env.TMPDIR || '/tmp', 'claude-hook-pub-'));
fs.mkdirSync('out/claude-hook', {recursive: true});
const serveUrl = await bundle({entryPoint: path.resolve('src/claude-hook/index.tsx'), publicDir: pub});
for (const id of ids) {
  const composition = await selectComposition({serveUrl, id});
  for (const f of [5, 60]) await renderStill({composition, serveUrl, frame: f, output: `out/claude-hook/${id}-f${f}.png`});
  if (!stillsOnly) await renderMedia({composition, serveUrl, codec: 'h264', outputLocation: `out/claude-hook/${id}.mp4`});
  console.log('done', id);
}

// Renders the 14 mae.spanish hook tests: `node render-mae.mjs stills` (one frame each) or `node render-mae.mjs` (videos).
import {bundle} from '@remotion/bundler';
import {renderMedia, selectComposition, renderStill} from '@remotion/renderer';
import path from 'path';
import {MAE} from './src/ugc/mae-hooks.mjs';
const stills = process.argv[2] === 'stills';
const serveUrl = await bundle({entryPoint: path.resolve('src/index.ts'), publicDir: path.resolve('public')});
const only = process.argv.slice(stills ? 3 : 2);
for (const r of MAE.filter(r => !only.length || only.includes(r.id))) {
  const composition = await selectComposition({serveUrl, id: r.id});
  if (stills) await renderStill({composition, serveUrl, output: `out/ugc/mae/${r.id}.png`, frame: 45});
  else await renderMedia({composition, serveUrl, codec: 'h264', outputLocation: `out/ugc/mae/${r.id}.mp4`});
  console.log('done', r.id);
}

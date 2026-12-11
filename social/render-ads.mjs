// usage: node render-ads.mjs [id-prefix …]   -> out/ads/<id>.png  (static image ads, src/ads/ads.mjs)
import {bundle} from '@remotion/bundler';
import {renderStill, selectComposition} from '@remotion/renderer';
import fs from 'fs'; import path from 'path';
import {ADS} from './src/ads/ads.mjs';
const only = process.argv.slice(2);
const dir = `${process.env.OUT || 'out'}/ads`;
fs.mkdirSync(dir, {recursive: true});
const serveUrl = await bundle({entryPoint: path.resolve('src/index.ts'), publicDir: path.resolve('public')});
for (const a of ADS.filter(a => !only.length || only.some(p => a.id.startsWith(p)))) {
  const composition = await selectComposition({serveUrl, id: a.id});
  await renderStill({composition, serveUrl, output: `${dir}/${a.id}.png`});
  console.log('done', a.id);
}

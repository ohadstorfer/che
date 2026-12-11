// Story reels (src/story):  node render-story.mjs <id> [--stills]   → out/story/<id>.mp4 (or one still per scene in out/story/preview/)
import {bundle} from '@remotion/bundler';
import {renderMedia, renderStill, selectComposition} from '@remotion/renderer';
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path';
import {storyTimeline} from './src/story/timeline.mjs';
const [id, flag] = process.argv.slice(2);
const timing = JSON.parse(fs.readFileSync(`src/story/timing/${id}.json`, 'utf8'));
// Only what this reel needs goes into the bundle, not all of public/ (it is gigabytes).
const pub = fs.mkdtempSync(path.join(os.tmpdir(), 'story-public-')), dir = timing.scenes[0].img.split('/').slice(0, 2).join('/');
fs.cpSync(`public/${dir}`, `${pub}/${dir}`, {recursive: true}); fs.cpSync('public/fonts', pub + '/fonts', {recursive: true}); fs.copyFileSync('public/posta-icon.png', pub + '/posta-icon.png');
const serveUrl = await bundle({entryPoint: path.resolve('src/index.ts'), publicDir: pub});
const composition = await selectComposition({serveUrl, id});
fs.mkdirSync('out/story/preview', {recursive: true});
if (flag === '--stills') {
  for (const [i, sc] of storyTimeline(timing).scenes.entries())
    await renderStill({composition, serveUrl, frame: sc.lines[0].start + 12, output: `out/story/preview/${id}-${i}.jpg`, imageFormat: 'jpeg', scale: 0.4});
} else {
  await renderMedia({composition, serveUrl, codec: 'h264', crf: 20, outputLocation: `out/story/${id}.mp4`});
  console.log('out', `out/story/${id}.mp4`, (composition.durationInFrames / 30).toFixed(1) + ' s');
}
fs.rmSync(pub, {recursive: true, force: true});

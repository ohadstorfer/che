// Renders Pancho's one long talking take for a tier reel: talk-calm cut out of its green and
// stood on the La Boca picture, framed as the reel's top panel, with the mouth driven by the
// reel's captions (rig/mouth-swap.py: talks in the speak windows, closed between).
//   node long-take.mjs [reel id]   -> public/tier/<id>-take.mp4
import fs from 'node:fs';
import {execFileSync} from 'node:child_process';
import {TIERS} from './src/tier/reels.mjs';
import {tierTimeline, FPS} from './src/tier/timeline.mjs';

const BIN = 'node_modules/@remotion/compositor-darwin-arm64';
const ff = (args) => execFileSync(`${BIN}/ffmpeg`, ['-v', 'error', '-y', ...args], {env: {...process.env, DYLD_LIBRARY_PATH: BIN}, stdio: 'inherit'});
const TGT = 'public/pancho/t1/talk-calm.mp4', SRC = TGT, BG = 'public/tier/la-boca-bg.jpg';
const TGT_FRAMES = 121;

const reel = TIERS.find(r => r.id === (process.argv[2] ?? TIERS[0].id));
const tl = tierTimeline(reel);
const work = `out/take-${reel.id}`;
for (const d of ['tgt', 'src', 'out']) { fs.rmSync(`${work}/${d}`, {recursive: true, force: true}); fs.mkdirSync(`${work}/${d}`, {recursive: true}); }
ff(['-i', TGT, `${work}/tgt/%04d.png`]);
ff(['-i', SRC, `${work}/src/%04d.png`]);
fs.writeFileSync(`${work}/plan.json`, JSON.stringify({total: tl.end + 6, fps: FPS, speak: tl.speak, tgtFrames: TGT_FRAMES, srcFps: 24}));
execFileSync('python3', ['rig/mouth-swap.py', `${work}/tgt`, `${work}/src`, `${work}/out`, '--plan', `${work}/plan.json`, '--bg', BG, '--debug'], {stdio: 'inherit'});
fs.mkdirSync('public/tier', {recursive: true});
ff(['-framerate', String(FPS), '-i', `${work}/out/%04d.png`, '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '18', `public/tier/${reel.id}-take.mp4`]);
fs.rmSync(work, {recursive: true, force: true});
console.log('saved', `public/tier/${reel.id}-take.mp4`, tl.end + 6, 'frames');

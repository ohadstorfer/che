// Story reels (src/story):  node story-make.mjs <id> images [img ...]   cartoon pictures via gemini-image.mjs (existing ones kept unless named)
//                           node story-make.mjs <id> voice                 Mac voices (say) → public/story/<id>/vo + src/story/timing/<id>.json
import {execFileSync} from 'node:child_process';
import fs from 'node:fs';
import {STORIES, STYLE} from './src/story/reels.mjs';

const [id, what, ...only] = process.argv.slice(2), s = STORIES.find(x => x.id === id);
if (!s || !['images', 'voice'].includes(what)) throw new Error('usage: node story-make.mjs <id> images|voice  ids: ' + STORIES.map(x => x.id).join(' '));
const dir = `public/story/${id.replace(/^story-/, '')}`;
fs.mkdirSync(dir + '/vo', {recursive: true});

if (what === 'images') {
  // The first picture sets the look of the cast; every later one gets it as a reference so the hero stays the same person.
  const first = `${dir}/${s.scenes[0].img}.jpg`;
  for (const [i, sc] of s.scenes.entries()) {
    const out = `${dir}/${sc.img}.jpg`;
    if (fs.existsSync(out) && !only.includes(sc.img)) continue;
    if (only.length && !only.includes(sc.img)) continue;
    const ref = i > 0 && fs.existsSync(first);
    const prompt = `${STYLE}\nCharacters: ${s.cast}${ref ? ' He must look EXACTLY like the man in the reference picture (same face, hat, coat and drawing style).' : ''}\nScene: ${sc.prompt}`;
    execFileSync('node', ['gemini-image.mjs', out, prompt, ...(ref ? [first] : [])], {stdio: 'inherit'});
  }
}

if (what === 'voice') {
  const VOICE = {en: 'Reed (Inglés (EE. UU.))', es: 'Eddy (Español (México))'};
  const timing = {scenes: []};
  for (const [i, sc] of s.scenes.entries()) {
    const lines = [];
    for (const [j, l] of sc.lines.entries()) {
      const lang = l.es ? 'es' : 'en', text = l[lang], base = `${dir}/vo/s${i}-l${j}`;
      execFileSync('say', ['-v', VOICE[lang], '-o', base + '.aiff', text]);
      execFileSync('afconvert', ['-f', 'WAVE', '-d', 'LEI16@44100', base + '.aiff', base + '.wav']);
      fs.rmSync(base + '.aiff');
      const dur = Number(/estimated duration: ([\d.]+)/.exec(execFileSync('afinfo', [base + '.wav']).toString())[1]);
      lines.push({file: base.replace(/^public\//, '') + '.wav', dur, text, es: lang === 'es'});
    }
    timing.scenes.push({img: `${dir.replace(/^public\//, '')}/${sc.img}.jpg`, lines});
  }
  fs.mkdirSync('src/story/timing', {recursive: true});
  fs.writeFileSync(`src/story/timing/${id}.json`, JSON.stringify(timing, null, 1));
  console.log(timing.scenes.map((x, i) => `${i}: ${x.lines.map(l => l.dur.toFixed(2)).join(' + ')}`).join('\n'));
}

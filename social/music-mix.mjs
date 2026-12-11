// Put a real song under a silent (or quiet) reel (2026-12-07: the accounts are personal, the user takes the risk).
//   node music-mix.mjs <video.mp4> <song.mp3 or part of its name> <out.mp4> [startSeconds]
// Without startSeconds it takes the loudest stretch of the song (usually the chorus), starting on the jump in energy
// just before it. Song fades in/out; if the video has its own audio (a voice) the song is ducked under it.
import {execFileSync} from 'node:child_process';
import fs from 'node:fs'; import path from 'node:path';
const R = path.resolve('node_modules/@remotion/compositor-darwin-arm64'), env = {...process.env, DYLD_LIBRARY_PATH: R};
const run = (bin, args, opt = {}) => execFileSync(`${R}/${bin}`, args, {env, maxBuffer: 1 << 30, ...opt});
const [video, songSpec, out, startArg] = process.argv.slice(2);
// "song#words": start on the line where those words are first sung (lyrics from ElevenLabs STT, cached next to the song)
const [songArg, chorus] = songSpec.split('#');
const song = fs.existsSync(songArg) ? songArg : (() => { const d = 'public/music/ar', f = fs.readdirSync(d).find(n => n.toLowerCase().includes(songArg.toLowerCase())); if (!f) throw new Error('no song ' + songArg); return `${d}/${f}`; })();
const probe = JSON.parse(run('ffprobe', ['-v', 'error', '-show_entries', 'stream=codec_type:format=duration', '-of', 'json', video]));
const dur = +probe.format.duration, hasAudio = probe.streams.some(s => s.codec_type === 'audio');
let start = startArg !== undefined ? +startArg : chorus ? chorusStart(song, chorus) : null;
if (start === null) {
  const pcm = run('ffmpeg', ['-v', 'error', '-i', song, '-ac', '1', '-ar', '8000', '-c:a', 'pcm_s16le', '-f', 'wav', '-']);
  start = +execFileSync('python3', ['-c', `
import sys, io, wave, numpy as np
w0 = wave.open(io.BytesIO(sys.stdin.buffer.read())); x = np.frombuffer(w0.readframes(w0.getnframes()), dtype=np.int16).astype(np.float32) / 32768; hop = 2000  # 0.25 s
r = np.sqrt(np.array([np.mean(x[i:i+hop]**2) for i in range(0, len(x)-hop, hop)]) + 1e-9); db = 20*np.log10(r)
n = len(db); w = max(4, int(float(sys.argv[1]) * 4)); lo, hi = int(n*0.15), max(int(n*0.15)+1, int(n*0.8) - w)
c = np.convolve(db, np.ones(w)/w, 'valid'); best = lo + int(np.argmax(c[lo:hi]))
# step back up to 2 s to the biggest rise in energy (the start of the section)
k0 = max(1, best - 8); jumps = db[k0:best+1] - db[k0-1:best]; s = k0 + int(np.argmax(jumps))
print(round(s * 0.25, 2))`, String(dur)], {input: pcm}).toString().trim();
}
// The bundled ffmpeg has no afade/sidechaincompress, so level, fades and ducking happen in numpy.
const tmp = fs.mkdtempSync('/tmp/music-mix-'), wav = (src, extra, to) => run('ffmpeg', ['-v', 'error', '-y', ...extra, '-i', src, '-ac', '2', '-ar', '48000', '-c:a', 'pcm_s16le', to]);
wav(song, ['-ss', String(start), '-t', dur.toFixed(3)], `${tmp}/m.wav`);
if (hasAudio) wav(video, [], `${tmp}/v.wav`);
execFileSync('python3', ['-c', `
import sys, wave, numpy as np
def rd(p):
    w = wave.open(p); return np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).reshape(-1, 2).astype(np.float32) / 32768
m = rd(sys.argv[1]); sr = 48000; n = int(float(sys.argv[3]) * sr)
m = np.pad(m, ((0, max(0, n - len(m))), (0, 0)))[:n]
m *= 10 ** (-15 / 20) / (np.sqrt(np.mean(m ** 2)) + 1e-9)          # about -15 dBFS RMS, loud like a reel
t = np.arange(n) / sr; g = np.minimum(1, t / 0.25) * np.clip((t[-1] - t) / 1.2, 0, 1)
out = m * g[:, None]
if sys.argv[2] != '-':
    v = rd(sys.argv[2]); v = np.pad(v, ((0, max(0, n - len(v))), (0, 0)))[:n]
    hop = sr // 50; env = np.sqrt(np.convolve(np.mean(v ** 2, 1), np.ones(hop) / hop, 'same'))
    speech = (env > 0.02).astype(np.float32); k = np.ones(sr // 3) / (sr // 3)
    duck = 1 - 0.75 * np.clip(np.convolve(speech, k, 'same') * 3, 0, 1)   # -12 dB under the voice
    out = out * 0.6 * duck[:, None] + v
pk = np.max(np.abs(out)); out = out * (0.95 / pk if pk > 0.95 else 1)
w = wave.open(sys.argv[4], 'wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(sr); w.writeframes((out * 32767).astype(np.int16).tobytes())
`, `${tmp}/m.wav`, hasAudio ? `${tmp}/v.wav` : '-', dur.toFixed(3), `${tmp}/mix.wav`]);
fs.mkdirSync(path.dirname(out), {recursive: true});
run('ffmpeg', ['-v', 'error', '-y', '-i', video, '-i', `${tmp}/mix.wav`, '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-shortest', '-movflags', '+faststart', out]);
fs.rmSync(tmp, {recursive: true, force: true});
fs.writeFileSync(out + '.song', JSON.stringify({song: path.basename(song, '.mp3'), start}));
console.log(`${out}  ← ${path.basename(song)} @ ${start}s`);

function chorusStart(song, words) {
  const cache = song.replace(/\.mp3$/, '.words.json');
  if (!fs.existsSync(cache)) {
    const key = fs.readFileSync(path.resolve('../.env'), 'utf8').match(/^ELEVENLABS_API_KEY=["']?([^"'\n]+)/m)[1];
    const res = execFileSync('curl', ['-s', 'https://api.elevenlabs.io/v1/speech-to-text', '-H', `xi-api-key: ${key}`, '-F', 'model_id=scribe_v1', '-F', 'language_code=spa', '-F', 'timestamps_granularity=word', '-F', `file=@${(fs.copyFileSync(song, '/tmp/stt-song.mp3'), '/tmp/stt-song.mp3')}`], {maxBuffer: 1 << 28}).toString();
    const j = JSON.parse(res); if (!j.words) throw new Error('stt: ' + res.slice(0, 200));
    fs.writeFileSync(cache, JSON.stringify(j.words.filter(w => w.type === 'word').map(w => [w.text, w.start, w.end])));
  }
  const W = JSON.parse(fs.readFileSync(cache, 'utf8')), norm = t => t.toLowerCase().normalize('NFD').replace(/[^a-zñ ]/g, '');
  const want = norm(words).split(' ');
  for (let i = 0; i < W.length; i++) {
    if (W[i][1] < 12) continue;                         // skip intros/spoken bits at the very start
    if (!want.every((x, k) => norm(W[i + k]?.[0] ?? '') === x)) continue;
    // back to the start of the sung line: the last pause > 0.45 s within 5 s before the words
    let j = i; while (j > 0 && W[i][1] - W[j - 1][1] < 2.5 && W[j][1] - W[j - 1][2] < 0.45) j--;
    return Math.max(0, +(W[j][1] - 0.25).toFixed(2));
  }
  throw new Error(`"${words}" not sung in ${path.basename(song)}`);
}

// Builds out/music.html: every Argentine song in public/music/ar (originals) and public/music/ar-covers (covers,
// with the YouTube source and views from covers.json), each with a player and "show in Finder" path.
// usage: node music-page.mjs   then open out/music.html
import fs from 'node:fs'; import path from 'node:path';
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'}[c]));
const list = dir => fs.existsSync(dir) ? fs.readdirSync(dir).filter(f => /\.(mp3|webm|m4a|opus)$/i.test(f)).sort((a, b) => a.localeCompare(b, 'es')) : [];
const covers = fs.existsSync('public/music/ar-covers/covers.json') ? JSON.parse(fs.readFileSync('public/music/ar-covers/covers.json', 'utf8')) : [];
const norm = s => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
const coverFiles = list('public/music/ar-covers');
const row = (dir, f, extra = '') => `<div class="row"><div class="t">${esc(f.replace(/\.[^.]+$/, ''))}${extra}</div>
  ${/\.mp3$/i.test(f) ? `<audio controls preload="none" src="../${dir}/${encodeURIComponent(f)}"></audio>` : '<span class="wait">convirtiendo…</span>'}</div>`;
const orig = list('public/music/ar').map(f => row('public/music/ar', f)).join('\n');
const cov = covers.map(c => {
  const f = c.title && coverFiles.find(x => norm(x.replace(/\.[^.]+$/, '')) === norm(c.title));
  const weak = !c.views || c.views < 10000;
  const meta = `<div class="m">${esc(c.song)} · ${c.views ? c.views.toLocaleString('es-AR') + ' vistas' : 'sin dato de vistas'} · ${esc(c.channel ?? '')}${weak ? ' · <b>flojo</b>' : ''}${c.id ? ` · <a href="https://www.youtube.com/watch?v=${c.id}" target="_blank">YouTube</a>` : ''}</div>`;
  return f ? row('public/music/ar-covers', f, meta) : `<div class="row"><div class="t">${esc(c.title ?? c.song)}${meta}</div><span class="wait">${c.id ? 'bajando…' : 'sin cover'}</span></div>`;
}).join('\n');
fs.mkdirSync('out', {recursive: true});
fs.writeFileSync('out/music.html', `<!doctype html><meta charset="utf-8"><title>Música argentina</title>
<style>body{font:15px -apple-system,system-ui,sans-serif;background:#F7EFE6;color:#3A2A20;max-width:980px;margin:32px auto;padding:0 20px}
h1{font-size:26px}h2{margin-top:36px}.row{display:flex;align-items:center;justify-content:space-between;gap:16px;background:#fff;border-radius:12px;padding:10px 14px;margin:8px 0}
.t{font-weight:600}.m{font-weight:400;font-size:13px;color:#7A6556;margin-top:3px}audio{width:320px;flex:none}.wait{color:#999;font-size:13px}a{color:#C2185B}</style>
<h1>Música argentina para los reels</h1><p>Carpetas: <code>social/public/music/ar</code> (originales) y <code>social/public/music/ar-covers</code> (covers).</p>
<h2>Originales (${list('public/music/ar').length})</h2>${orig}
<h2>Covers (${covers.filter(c => c.id).length})</h2>${cov}`);
console.log('out/music.html');

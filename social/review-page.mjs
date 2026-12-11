// One page to review the batch of 2026-12-07 (posted by hand): node review-page.mjs → out/revisar.html (open in Chrome)
// Sections: UGC hook + demo with a song, UGC hook + value with Pancho + song, vibes, value carousels.
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path';
const S = path.resolve('.'), rel = p => 'file://' + encodeURI(path.resolve(p));
// Already posted (content/registry.json) stays off the page; a Pancho copy of a posted list reel too.
const reg = JSON.parse(fs.readFileSync('content/registry.json', 'utf8')).pieces ?? {};
const posted = id => (reg[id.replace(/-pancho$/, '')]?.posts ?? []).length > 0;
const songOf = f => { try { return JSON.parse(fs.readFileSync(f + '.song', 'utf8')); } catch { return null; } };
const vids = dir => fs.existsSync(dir) ? fs.readdirSync(dir).filter(f => f.endsWith('.mp4') && !f.includes('-follow') && !f.includes('-silent') && !posted(f.slice(0, -4))).sort().map(f => path.join(dir, f)) : [];
const card = (f, note = '') => { const s = songOf(f); return `<figure><video src="${rel(f)}" controls preload="metadata" playsinline></video><figcaption><b>${path.basename(f, '.mp4')}</b>${s ? `<br>🎵 ${s.song} · desde ${s.start}s` : ''}${note}</figcaption></figure>`; };
const caro = fs.readdirSync('approved/carousels-value').filter(d => !d.startsWith('.') && !posted(d)).sort().map(d => `<figure class="c"><div class="slides">${fs.readdirSync(`approved/carousels-value/${d}`).filter(f => f.endsWith('.png')).sort().map(f => `<img loading="lazy" src="${rel(`approved/carousels-value/${d}/${f}`)}">`).join('')}</div><figcaption><b>${d}</b></figcaption></figure>`);
const sec = (t, items) => `<h2>${t} <small>(${items.length})</small></h2><div class="grid">${items.join('')}</div>`;
const html = `<!doctype html><meta charset="utf-8"><title>Posta · para revisar</title><style>
body{font:15px -apple-system,system-ui;background:#F7EFE6;color:#3A2A20;margin:24px}h1{margin:0 0 4px}h2{margin:36px 0 12px}small{color:#7A6556;font-weight:400}
.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(240px,1fr));gap:18px}figure{margin:0;background:#fff;border-radius:14px;padding:10px;box-shadow:0 1px 3px #0001}
video{width:100%;aspect-ratio:9/16;border-radius:10px;background:#000}figcaption{font-size:13px;margin-top:6px;line-height:1.4}
.c{grid-column:span 2}.slides{display:flex;gap:6px;overflow-x:auto}.slides img{height:300px;border-radius:8px}</style>
<h1>Para revisar · ${new Date().toLocaleDateString('es-AR')}</h1><p>Solo lo que todavía no se publicó. Todo con canción original (las cuentas son personales). Los <i>-follow</i> (cierre "Follow for more" para TikTok/YouTube) están en la misma carpeta.</p>
${sec('UGC hook + valor + CTA · Pancho', vids('out/con-musica/ugc-value').map(f => card(f)))}
${sec('Vibes de Argentina', vids('out/vibes').map(f => card(f)))}
${sec('UGC hook + demo', vids('out/con-musica/ugc-demo').map(f => card(f)))}
${sec('Carruseles hook + valor + CTA', caro)}`;
fs.writeFileSync('out/revisar.html', html); console.log('out/revisar.html');

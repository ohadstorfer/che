// usage: node signals.mjs   → data/signals.json: what people ask and ask for. Public pages only, nothing is posted.
//   preguntas: what Google completes after each seed (real searches); tendencias: what Argentina searches today;
//   comentarios: the most liked comments under the radar's best Shorts (YouTube Data API, 1 unit each).
import fs from 'node:fs';
import {DIR, open, outliers} from './lib.mjs';
import {yt} from './collect.mjs';

const SEEDS = ['why do argentinians', 'why is argentina', 'why does argentina', 'why do argentines', 'are argentinians', 'is it rude in argentina', 'what do argentinians', 'argentinian men', 'argentinian women', 'dating an argentinian', 'argentina vs', 'argentine spanish',
  'argentinian spanish vs', 'is argentinian spanish', 'what does boludo', 'what does che', 'how to say in argentina', 'argentinian slang', 'argentina culture', 'argentina food', 'argentinian mate', 'why is spanish so', 'why do spanish speakers', 'spanish words that', 'how to learn spanish', 'i understand spanish but', 'learning spanish is'];
const get = async u => (await fetch(u, {signal: AbortSignal.timeout(15_000)})).text();
const preguntas = {};
for (const s of SEEDS) { try { preguntas[s] = JSON.parse(await get('https://suggestqueries.google.com/complete/search?' + new URLSearchParams({client: 'firefox', hl: 'en', gl: 'us', q: s + ' '})))[1].filter(q => q !== s); } catch {} }
const xml = await get('https://trends.google.com/trending/rss?geo=AR').catch(() => '');
const tendencias = [...xml.matchAll(/<item>\s*<title>([^<]+)/g)].map(m => m[1]).slice(0, 25);
const comentarios = [];
for (const p of outliers(open()).filter(p => p.platform === 'youtube' && ['argentina', 'idiomas', 'profe', 'general'].includes(p.grp)).slice(0, 60)) {
  try {
    const items = (await yt('commentThreads', {part: 'snippet', videoId: p.id, order: 'relevance', maxResults: 12, textFormat: 'plainText'})).items;
    for (const i of items) { const c = i.snippet.topLevelComment.snippet; if (c.likeCount >= 5) comentarios.push({video: p.title.slice(0, 90), x: +p.x.toFixed(1), likes: c.likeCount, respuestas: i.snippet.totalReplyCount, texto: c.textDisplay.slice(0, 240)}); }
  } catch {}
}
comentarios.sort((a, b) => b.likes - a.likes);
fs.writeFileSync(DIR + 'signals.json', JSON.stringify({leido: new Date().toISOString(), preguntas, tendencias, comentarios: comentarios.slice(0, 250)}, null, 1));
console.log(`${Object.values(preguntas).flat().length} preguntas, ${tendencias.length} tendencias, ${comentarios.length} comentarios`);

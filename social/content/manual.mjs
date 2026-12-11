// Pancho videos go to TikTok, Instagram and Facebook by hand since 2026-12-02, each with a song picked in the app
// (the queue still posts them to YouTube with our cumbia, and to X). This builds that plan:
// 2 videos a day, never more, at fixed Argentina times, with the file to upload and the song to put on it.
// Read only: marking one as posted is the page's "Ya la publiqué…" button (registry.json), which drops it from the plan.
const PER_DAY = [{h: 12, m: 30}, {h: 19, m: 30}]; // ART; about 10:30 and 17:30 in New York
const DAYS = 14;
const TYPES = ['celeb', 'versus-mx', 'literal', 'versus-es', 'versus-tour']; // taken in turn, so no two alike in a row

// The song is a suggestion: search it in the app's music. If it isn't there, take another of the same line.
const SONGS = {
  celeb: {genre: 'Hinchada / cuarteto', list: ['Fanático (Lali)', 'Soy cordobés (Rodrigo)', 'Mi novia se cayó en un pozo ciego (Los Auténticos Decadentes)', 'Bombón asesino (Los Palmeras)'], messi: ['Muchachos, ahora nos volvimos a ilusionar (La Mosca)', 'La mano de Dios (Rodrigo)']},
  'versus-mx': {genre: 'Cumbia', list: ['Bombón asesino (Los Palmeras)', 'No me arrepiento de este amor (Gilda)', 'Se te ve la tanga (Damas Gratis)', 'Beso a beso (La Mona Jiménez)', 'Una cerveza (Ráfaga)']},
  'versus-es': {genre: 'Rock nacional', list: ['De música ligera (Soda Stereo)', 'Matador (Los Fabulosos Cadillacs)', 'Demoliendo hoteles (Charly García)', 'Flaca (Andrés Calamaro)', 'Ji ji ji (Patricio Rey y sus Redonditos de Ricota)']},
  'versus-tour': {genre: 'Rock nacional de fiesta', list: ['La guitarra (Los Auténticos Decadentes)', 'Loco un poco (Turf)', 'Irresponsables (Babasónicos)', 'La bolsa (Bersuit Vergarabat)', 'Mi novia se cayó en un pozo ciego (Los Auténticos Decadentes)']},
  literal: {genre: 'Trap / urbano argentino', list: ['Quevedo: Bzrp Music Sessions, Vol. 52 (Bizarrap)', 'Goteo (Duki)', 'Mamichula (Trueno, Nicki Nicole)', 'Automático (María Becerra)', 'Wapo traketero (Nicki Nicole)']},
};

/** The newest render without our cumbia (posta-videos), else the feed copy. */
function fileOf(p) {
  const mp4 = p.files.filter(f => /\.mp4$/i.test(f.rel) && f.place !== 'S3' && !/(^|\/)old\//.test(f.rel) && !/blur-host/.test(f.rel));
  const ver = f => Number(/-v(\d+)\.mp4$/i.exec(f.rel)?.[1] ?? 0);
  const raw = mp4.filter(f => f.place !== 'approved').sort((a, b) => ver(b) - ver(a))[0];
  const pick = (p.type === 'literal' ? null : raw) ?? mp4.find(f => f.place === 'approved') ?? raw;
  if (!pick) return null;
  const clean = pick.place !== 'approved' && p.type !== 'literal';
  return {place: pick.place, rel: pick.rel, music: clean ? 'sin música: la canción va sola, bajala un poco para que se escuche la voz' : 'ya trae una cumbia bajita: poné la canción baja o bajá el "sonido original" solo un poco'};
}

export function manualPlan(inv, now = Date.now()) {
  const posted = (p, net) => p.posts.some(x => x.net === net && ['posted', 'unverified'].includes(x.state));
  const pools = Object.fromEntries(TYPES.map(t => [t, inv.pieces
    .filter(p => p.type === t && ['approved', 'queued', 'posted'].includes(p.status) && !['instagram', 'tiktok', 'facebook'].every(n => posted(p, n)))
    .map(p => ({p, file: fileOf(p)})).filter(x => x.file)
    .sort((a, b) => a.p.id.localeCompare(b.p.id))]));
  const turn = [];
  for (let k = 0; turn.length < DAYS * PER_DAY.length && TYPES.some(t => pools[t].length); k++) {
    const t = TYPES[k % TYPES.length];
    if (pools[t].length) turn.push(pools[t].shift());
  }
  const ART = -3, day0 = Math.floor((now + ART * 3_600_000) / 86_400_000) * 86_400_000;
  const slots = [];
  for (let d = 0; slots.length < turn.length && d <= DAYS; d++)
    for (const s of PER_DAY) { const at = day0 + d * 86_400_000 + ((s.h - ART) * 60 + s.m) * 60_000; if (at > now - 3_600_000) slots.push(at); }
  const used = {};
  return turn.slice(0, slots.length).map(({p, file}, i) => {
    const s = SONGS[p.type], n = used[p.type] = (used[p.type] ?? -1) + 1;
    const list = p.type === 'celeb' && /messi/.test(p.id) ? s.messi : s.list;
    return {at: new Date(slots[i]).toISOString(), id: p.id, title: p.title, type: p.type, genre: s.genre,
      song: list[n % list.length], alt: list[(n + 1) % list.length], file, done: {instagram: posted(p, 'instagram'), tiktok: posted(p, 'tiktok'), facebook: posted(p, 'facebook')}};
  });
}

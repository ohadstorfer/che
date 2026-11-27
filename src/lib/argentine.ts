import { MATCH_SIZE, isPhrase, matchable, shuffle } from './answers';
import data from './argentine.json';
import { all } from './fetch-all';
import type { QueueItem } from './round';
import { loadLexicon } from './session';
import { supabase } from './supabase';
import { cultureTones } from './theme';
import type { Form, Sentence, SentenceToken } from './types';
import { packWordArt } from './word-art-map';

// ---------------------------------------------------------------------------
// Argentine vocabulary (the Words tab's second half): themed packs of words
// Argentines use, apart from the course. Built from Wiktionary and beyond by agents and
// shipped inside the app (docs/argentine/words.yaml → `npm run argentine:build`).
// A pack is played through the course's own exercises, but nothing is
// scheduled: a pack is replayed when she wants, and her best score is kept on
// the device (argentine-scores.ts), the way Culture keeps its finished classes.
// ---------------------------------------------------------------------------

export interface ArWord {
  id: string;
  es: string;
  pos: 'noun' | 'verb' | 'adj' | 'adv' | 'intj' | 'phrase';
  en: string;
  /** How it is used: register, nuance, origin. */
  note: string;
  /** Two or three words shown beside the translation when it alone could mislead: "Cheer of support". */
  tag?: string;
  example: { es: string; en: string; audio?: string };
  /** The word as it appears in the example — what the blank is cut out of. */
  gap: string;
  /** 1 everyone says it · 2 common · 3 less common, still understood. */
  level: 1 | 2 | 3;
  /** Storage path of the recording, once it exists (npm run argentine:tts). */
  audio?: string;
  /** Who says it and its example — a row of `voices`. */
  voice?: string;
}

export interface ArPack {
  slug: string;
  theme: string;
  /** Its step in the theme: "Essentials II", "Going deeper". */
  name: string;
  /** The theme and the step together: "Everyday talk · Essentials II". */
  title: string;
  emoji: string;
  about: string;
  /** The rude pack: marked, and kept out of every other pack's wrong answers. */
  vulgar: boolean;
  words: ArWord[];
}

export interface ArTheme {
  slug: string;
  title: string;
  emoji: string;
  about: string;
  vulgar: boolean;
}

export const arThemes = (data as { themes: ArTheme[] }).themes;
export const arPacks = (data as unknown as { packs: ArPack[] }).packs;
export const arWordCount = arPacks.reduce((n, p) => n + p.words.length, 0);

export const findPack = (slug: string) => arPacks.find((p) => p.slug === slug) ?? null;

export const findTheme = (slug: string) => arThemes.find((t) => t.slug === slug) ?? null;
export const packsOf = (theme: string) => arPacks.filter((p) => p.theme === theme);

/** A pack's colour, dealt by its theme so the packs of one theme match. */
export function packTone(theme: string) {
  const i = arThemes.findIndex((t) => t.slug === theme);
  return cultureTones[Math.max(i, 0) % cultureTones.length];
}

// ---------------------------------------------------------------------------
// Words she already knows from the course aren't taught again.
// ---------------------------------------------------------------------------

const fold = (s: string) =>
  s
    .toLocaleLowerCase('es')
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .trim();

// The set costs every form_states row she has plus the whole lexicon — seconds
// on a slow phone once she has met a couple of thousand words. So it is kept
// for the app's life and refreshed behind the screen: what she knows only ever
// grows, so a set from a few minutes ago is never wrong about a word she knew.
const courseWords = new Map<string, Set<string>>();
const courseWordsLoading = new Map<string, Promise<Set<string>>>();

/** The last set loaded for her, if any — for a screen's first frame. */
export const cachedCourseWords = (userId: string) => courseWords.get(userId) ?? null;

/** Every word she has learned in the course, by its spelling and by its
 *  lemma — answered at least once, not merely skipped past by a placement.
 *  Fetches fresh (one fetch at a time per user) and keeps the answer. */
export function loadCourseWords(userId: string): Promise<Set<string>> {
  const running = courseWordsLoading.get(userId);
  if (running) return running;
  const load = fetchCourseWords(userId)
    .then((set) => {
      courseWords.set(userId, set);
      return set;
    })
    .finally(() => courseWordsLoading.delete(userId));
  courseWordsLoading.set(userId, load);
  return load;
}

/** Warms the set up before she opens a pack, if it isn't there yet. */
export function prefetchCourseWords(userId: string) {
  if (!courseWords.has(userId)) loadCourseWords(userId).catch(() => {});
}

async function fetchCourseWords(userId: string): Promise<Set<string>> {
  // Her ids matched against the shared lexicon: sending them back in an `in`
  // list broke once she knew a few hundred words (the URL outgrew the gateway).
  const [states, lexicon] = await Promise.all([
    all<{ form_id: string }>(() => supabase.from('form_states').select('form_id').eq('user_id', userId).order('form_id')),
    loadLexicon(),
  ]);
  const met = new Set(states.map((s) => s.form_id));
  // Only the course words a Words pack also teaches matter here.
  const ours = new Set(arPacks.flatMap((p) => p.words.map((w) => fold(w.es))));
  const candidates = lexicon.filter((f) => met.has(f.id) && (ours.has(fold(f.form)) || ours.has(fold(f.lemma))));
  // A placement that skips units writes a state for every word in them, words
  // she has never seen. Learned means answered: a commit in a lesson, a
  // practice or the test itself. Asked in small batches (the URL limit above);
  // if the check fails, every state counts, as it did before.
  const answered = new Set<string>();
  try {
    for (let i = 0; i < candidates.length; i += ANSWERED_BATCH) {
      const ids = candidates.slice(i, i + ANSWERED_BATCH).map((f) => f.id);
      const rows = await all<{ form_id: string }>(() =>
        supabase.from('srs_commits').select('form_id').eq('user_id', userId).in('form_id', ids).order('form_id'),
      );
      for (const r of rows) answered.add(r.form_id);
    }
  } catch {
    for (const f of candidates) answered.add(f.id);
  }
  const out = new Set<string>();
  for (const f of candidates) {
    if (!answered.has(f.id)) continue;
    out.add(fold(f.form));
    out.add(fold(f.lemma));
  }
  return out;
}

/** Form ids per check of which words she has answered — well under the URL limit. */
const ANSWERED_BATCH = 80;

export const knownIn = (known: Set<string>, w: ArWord) => known.has(fold(w.es));

// ---------------------------------------------------------------------------
// Playing a pack through the course's exercises
//
// Each word becomes a Form the exercises can read (id `ar:<slug>`), and its
// example a one-target Sentence for the gap. Nothing here touches the
// database: the round is graded on the screen and only its score is kept.
// ---------------------------------------------------------------------------

export function toForm(w: ArWord): Form {
  return {
    id: `ar:${w.id}`,
    lemma_id: `ar:${w.id}`,
    lemma: w.es,
    pos: w.pos,
    form: w.es,
    gloss_en: w.en,
    // The whole translation, not its first sense: "cool, great" is one meaning here.
    meaning_en: w.en,
    meanings_en: [w.en],
    gloss_note_en: w.note,
    features: {},
    unit_id: '',
    unit_ordinal: 0,
    unit_order: 0,
    is_glue: false,
    register: 'informal',
    audio_path: w.audio ?? null,
    voice_id: w.audio ? (w.voice ?? null) : null,
  };
}

/** The word as the blank asks for it: its surface in the example, so a verb's
 *  wrong answers are other inflected words rather than infinitives. */
export const toGapForm = (w: ArWord): Form => ({ ...toForm(w), form: uncapped(w) });

/** The gap as it reads out of its sentence: "Atenti" opens its example, but
 *  as one option among lowercase ones its capital would mark it as the odd one
 *  out. A word that is always capitalised keeps it. */
function uncapped(w: ArWord) {
  const first = w.gap.charAt(0);
  const always = w.es.charAt(0) !== w.es.charAt(0).toLocaleLowerCase('es');
  return always ? w.gap : first.toLocaleLowerCase('es') + w.gap.slice(1);
}

const bare = (s: string) => fold(s).replace(/[^\p{L}\p{N}]+/gu, '');

/** The example as a sentence whose one graded token is the word. */
export function toSentence(w: ArWord): Sentence {
  const id = `ar:${w.id}`;
  const parts = w.example.es.split(/\s+/).filter(Boolean);
  const want = w.gap.split(/\s+/).map(bare);
  const at = parts.findIndex((_, i) => want.every((g, j) => bare(parts[i + j] ?? '') === g));
  const tokens: SentenceToken[] = [];
  for (let i = 0; i < parts.length; i++) {
    if (i === at) {
      tokens.push({ surface: parts.slice(i, i + want.length).join(' '), form_ids: [id] });
      i += want.length - 1;
    } else {
      tokens.push({ surface: parts[i], form_ids: [] });
    }
  }
  return {
    id,
    unit_id: '',
    es: w.example.es,
    en: w.example.en,
    en_alt: [],
    es_alt: [],
    audio_path: w.example.audio ?? null,
    voice_id: w.example.audio ? (w.voice ?? null) : null,
    target_form_id: id,
    difficulty: 0,
    tokens,
    form_ids: [id],
    shown: null,
  };
}

/** A pack's item: an intro card for a word, or an exercise. */
export type PackItem = { kind: 'intro'; word: ArWord } | { kind: 'exercise'; item: QueueItem };

/** How many words are taught before they are matched up. */
const BATCH = MATCH_SIZE;

const exercise = (item: Omit<QueueItem, 'state'>): PackItem => ({ kind: 'exercise', item: { ...item, state: null } });

/**
 * A play of a pack, as long as a course lesson (about 13–17 screens for its
 * four or five words) and never mixing in another pack's words.
 *
 * The first time through, the new words are taught four at a time — an intro
 * card each, then a matching screen (or a quick meaning check for a phrase,
 * which matching leaves out). Then every word comes round again in passes,
 * each a little harder: find it in its example sentence, then pick the
 * Spanish for the English (single words only). A replay skips the cards: a
 * matching screen where the pack allows one, a pass picking each word's
 * meaning, then the same two.
 *
 * `review` are the pack's words she already knows from the course. They get
 * no card, but join the passes when the pack has too few new words to make a
 * round of its own (a pack where the course taught her three of four words
 * would otherwise be over in four screens).
 *
 * Only the Words tab's packs play the long way (`long`). The first class and
 * a unit's slang class keep the short round: a taste, and a step on the road
 * that carries on in /practice.
 */
export function buildPackRound(
  words: ArWord[],
  firstTime: boolean,
  { long = false, review = [] }: { long?: boolean; review?: ArWord[] } = {},
): PackItem[] {
  if (long) {
    const known = words.length >= 3 || !review.length ? [] : review;
    return firstTime ? buildLongRound(words, known) : buildLongRound([], [...words, ...known]);
  }
  if (firstTime) {
    const out: PackItem[] = [];
    for (let i = 0; i < words.length; i += BATCH) {
      const batch = words.slice(i, i + BATCH);
      for (const w of batch) out.push({ kind: 'intro', word: w });
      out.push(...askMatch(batch));
    }
    out.push(...shuffle(words).map(askGap));
    return out;
  }
  const mixed = shuffle(words);
  const singles = mixed.map((w, i) =>
    i % 3 === 0 ? askGap(w) : askChoice(w, i % 3 === 1 || isPhrase(w.es) ? 'es_to_en' : 'en_to_es'),
  );
  const pairs = shuffle(words.filter((w) => !isPhrase(w.es))).slice(0, BATCH);
  const block = pairs.length >= 3 ? askMatch(pairs).slice(0, 1) : [];
  singles.splice(Math.floor(singles.length / 2), 0, ...block);
  return singles;
}

const askGap = (w: ArWord) =>
  exercise({ form: toGapForm(w), mode: 'sentence_gap', direction: 'en_to_es', sentence: toSentence(w) });
const askChoice = (w: ArWord, direction: QueueItem['direction']) =>
  exercise({ form: toForm(w), mode: 'multiple_choice', direction });
/** A matching screen for the words that can be paired, a meaning check for the rest (phrases). */
const askMatch = (group: ArWord[]): PackItem[] => {
  const forms = matchable(group.map(toForm));
  const matched = new Set(forms.map((f) => f.id));
  const rest = group.filter((w) => !matched.has(`ar:${w.id}`)).map((w) => askChoice(w, 'es_to_en'));
  return forms.length >= 3
    ? [exercise({ form: forms[0], mode: 'matching', direction: 'es_to_en', group: forms }), ...rest]
    : group.map((w) => askChoice(w, 'es_to_en'));
};
const wordOf = (it: PackItem) => (it.kind === 'intro' ? it.word.id : it.item.form.id.replace(/^ar:/, ''));

/** The words that have a picture (word-art-map), for the picture exercise. */
const hasArt = (w: ArWord) => !!packWordArt[w.es];

/** The meaning's words worth comparing: "money, cash" → money, cash. */
const meaningWords = (en: string) =>
  new Set(en.toLowerCase().split(/[^a-z]+/).filter((t) => t.length > 2 && !STOP.has(t)));
const STOP = new Set(['the', 'and', 'for', 'with', 'something', 'someone', 'very', 'really', 'get', 'have']);

/** Three other words with pictures to stand beside a word's own, from other
 *  themes — a theme's pictures look alike (a bill, a wad of cash and a piggy
 *  bank all read as "guita") — and never a rude word beside a clean one. None
 *  may mean the same (guita, plata and mango are all "money"), and no two may
 *  wear the same picture: two answers that look right is no question. */
function pictureDecoys(w: ArWord): Form[] | null {
  const home = arPacks.find((p) => p.words.some((x) => x.id === w.id));
  const clean = (x: ArWord) => home?.vulgar || !arPacks.some((p) => p.vulgar && p.words.some((y) => y.id === x.id));
  const own = meaningWords(w.en);
  const ok = (x: ArWord) =>
    x.id !== w.id && hasArt(x) && clean(x) && ![...meaningWords(x.en)].some((t) => own.has(t));
  const away = arPacks.filter((p) => p.theme !== home?.theme).flatMap((p) => p.words).filter(ok);
  const picked: ArWord[] = [];
  const pictures = new Set([packWordArt[w.es]]);
  const taken = new Set(own);
  for (const x of shuffle(away)) {
    if (picked.length === 3) break;
    const words = meaningWords(x.en);
    if (pictures.has(packWordArt[x.es]) || [...words].some((t) => taken.has(t))) continue;
    picked.push(x);
    pictures.add(packWordArt[x.es]);
    for (const t of words) taken.add(t);
  }
  return picked.length === 3 ? picked.map(toForm) : null;
}

/**
 * The lesson-length round, for any words: `fresh` ones are taught (a card
 * each, four at a time, then matched up), `known` ones open on a matching
 * screen where four can be paired and a pass asking each one's meaning. Then
 * every word goes through the same two passes: find it in its example, then
 * produce the Spanish for the English.
 *
 * The passes don't ask the same way every time — the way the course doesn't.
 * A word met today gets the gentle forms; a word she has played before gets
 * the harder ones, turn and turn about:
 *   meaning   known: its picture (where it has one), by ear, or read
 *   example   fresh: pick the word · known: from a bigger bank of tiles, or
 *             with the sentence heard instead of translated
 *   Spanish   fresh: build it from letters · known: build it, or type it.
 *             Phrases skip this pass: for them it would be a third meaning
 *             question.
 * A pack, "Practice again" and a shuffle all play this.
 */
/**
 * Screens a Words round plans (cards and questions), so that with its re-asks
 * (WORDS_RETRIES) it never passes WORDS_MAX — the course's own ceiling
 * (round.ts ROUND_SCREENS_MAX).
 */
export const WORDS_MAX = 16;
export const WORDS_RETRIES = 3;
const WORDS_PLANNED = WORDS_MAX - WORDS_RETRIES;

export function buildLongRound(fresh: ArWord[], known: ArWord[]): PackItem[] {
  const out: PackItem[] = [];
  const isFresh = new Set(fresh.map((w) => w.id));
  // What a question may be given up for, when the round runs long: the lower,
  // the sooner it goes (the opener match, then writing a known word, ...).
  const rank = new Map<PackItem, number>();
  // One pass: every word once, in a new order, never opening on the word the
  // last screen just asked.
  const pass = (ws: ArWord[], ask: (w: ArWord, i: number) => PackItem, worth: (w: ArWord) => number) => {
    let order = shuffle(ws);
    const last = out.length ? wordOf(out[out.length - 1]) : null;
    if (order.length > 1 && order[0].id === last) order = [...order.slice(1), order[0]];
    for (const [i, w] of order.entries()) {
      const it = ask(w, i);
      rank.set(it, worth(w));
      out.push(it);
    }
  };
  // Where each word's turn starts, so the forms come round evenly rather
  // than in the same order for every word.
  const turn = Math.floor(Math.random() * 3);

  const meaning = (w: ArWord, i: number): PackItem => {
    const ways = ['picture', 'listen', 'read'] as const;
    for (let k = 0; k < ways.length; k++) {
      const way = ways[(i + turn + k) % ways.length];
      if (way === 'picture' && hasArt(w)) {
        const decoys = pictureDecoys(w);
        if (decoys) return exercise({ form: toForm(w), mode: 'picture_pick', direction: 'es_to_en', decoys });
      }
      if (way === 'listen' && w.audio) return exercise({ form: toForm(w), mode: 'listen', direction: 'es_to_en' });
      if (way === 'read') break;
    }
    return askChoice(w, 'es_to_en');
  };
  const example = (w: ArWord, i: number): PackItem => {
    if (isFresh.has(w.id)) return askGap(w);
    const sentence = toSentence(w);
    const byEar = (i + turn) % 2 === 0 && !!sentence.audio_path;
    return exercise({
      form: toGapForm(w),
      mode: byEar ? 'sentence_gap' : 'sentence_gap_tiles',
      direction: 'en_to_es',
      sentence,
      ...(byEar ? { byEar: true } : null),
    });
  };
  const spanish = (w: ArWord, i: number): PackItem =>
    exercise({
      form: toForm(w),
      mode: isFresh.has(w.id) || (i + turn) % 2 === 0 ? 'word_build' : 'typing',
      direction: 'en_to_es',
    });

  for (let i = 0; i < fresh.length; i += BATCH) {
    const batch = fresh.slice(i, i + BATCH);
    for (const w of batch) out.push({ kind: 'intro', word: w });
    out.push(...askMatch(batch));
  }
  if (known.length) {
    const opener = askMatch(shuffle(known).slice(0, BATCH));
    if (opener[0]?.kind === 'exercise' && opener[0].item.mode === 'matching') {
      rank.set(opener[0], 0);
      out.push(opener[0]);
    }
    pass(known, meaning, () => 3);
  }
  const all = [...fresh, ...known];
  pass(all, example, () => 4);
  pass(all.filter((w) => !isPhrase(w.es)), spanish, (w) => (isFresh.has(w.id) ? 2 : 1));

  // Too many questions: give up the least needed, latest first. Intro cards
  // and the matching that teaches new words are never given up.
  // Screens, as the course counts them and the round's counter shows them:
  // the new words' cards too.
  let asked = out.length;
  for (let worth = 0; worth <= 4 && asked > WORDS_PLANNED; worth++) {
    for (let i = out.length - 1; i >= 0 && asked > WORDS_PLANNED; i--) {
      if (rank.get(out[i]) === worth) {
        out.splice(i, 1);
        asked--;
      }
    }
  }
  return spreadOut(out, wordOf);
}

/**
 * The same word never asked twice in a row (its intro card and the question
 * that follows it are fine): a repeat is moved to the nearest later spot
 * between two other words, else to an earlier one past its card.
 */
function spreadOut(items: PackItem[], wordOf: (it: PackItem) => string): PackItem[] {
  const out = [...items];
  const asked = (i: number) => out[i]?.kind === 'exercise';
  const clash = (i: number) => i > 0 && asked(i) && asked(i - 1) && wordOf(out[i]) === wordOf(out[i - 1]);
  const fits = (at: number, it: PackItem) =>
    (at === 0 || !asked(at - 1) || wordOf(out[at - 1]) !== wordOf(it)) && (at >= out.length || wordOf(out[at]) !== wordOf(it));
  for (let i = 1; i < out.length; i++) {
    if (!clash(i)) continue;
    const [it] = out.splice(i, 1);
    const card = out.findIndex((x) => x.kind === 'intro' && wordOf(x) === wordOf(it));
    let at = -1;
    for (let k = i + 1; k <= out.length && at < 0; k++) if (fits(k, it)) at = k;
    for (let k = i - 1; k > card && at < 0; k--) if (out[k].kind === 'exercise' && fits(k, it)) at = k;
    out.splice(at < 0 ? i : at, 0, it);
  }
  return out;
}

/** How many words the wrong answers are chosen among, at the least. */
const DECOY_POOL = 24;

/**
 * The words a pack's wrong answers are drawn from: its own and its theme's, so
 * a food word is told apart from other food; topped up with clean words from
 * other themes only when the theme is small. A clean pack never offers a rude
 * word as a decoy.
 */
export function decoyWords(pack: ArPack): ArWord[] {
  const theme = arPacks.filter((p) => p.theme === pack.theme && p.slug !== pack.slug).flatMap((p) => p.words);
  const pool = [...pack.words, ...theme];
  if (pool.length >= DECOY_POOL) return pool;
  const clean = shuffle(arPacks.filter((p) => !p.vulgar && p.theme !== pack.theme).flatMap((p) => p.words));
  return [...pool, ...clean.slice(0, DECOY_POOL - pool.length)];
}

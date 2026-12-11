import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';

import { type ArWord, type PackItem, arPacks, buildLongRound } from './argentine';
import type { PackScore } from './argentine-scores';
import { shuffle } from './answers';
import { preloadAudio } from './audio';
import { localKey } from './side-progress';
import { preloadPackArt } from './word-art';

// ---------------------------------------------------------------------------
// How each Argentine word has gone: how often it was asked, how often she got
// it wrong on the first try, and when it was last asked. Kept on the phone
// only, one key per account (side_progress allows culture and pack rows
// alone). It is what "Practice again" picks from: the words she misses most,
// has seen least, and hasn't seen in longest.
// ---------------------------------------------------------------------------

export interface WordStat {
  asked: number;
  missed: number;
  /** When it was last asked (ms since epoch). */
  at: number;
}

const KEY = 'argentine:words';
const DAY_MS = 86_400_000;

/** Her stats as last read or saved, under the account key they belong to:
 *  the Words tab and a round can draw from them with no wait. */
let lastStats: { key: string; stats: Record<string, WordStat> } | null = null;

async function readStats(): Promise<Record<string, WordStat>> {
  const key = await localKey(KEY);
  if (lastStats?.key === key) return lastStats.stats;
  // Another account on this phone: rounds drawn for the last one aren't hers.
  ready.clear();
  let stats: Record<string, WordStat> = {};
  try {
    const raw = await AsyncStorage.getItem(key);
    if (raw) stats = JSON.parse(raw) as Record<string, WordStat>;
  } catch {
    // Nothing to go on: every word reads as never asked.
  }
  lastStats = { key, stats };
  return stats;
}

/** Adds a round's first tries, word by word (true = right). */
export async function saveWordTries(tries: { id: string; right: boolean }[]): Promise<void> {
  if (!tries.length) return;
  const key = await localKey(KEY);
  const all = { ...(await readStats()) };
  const now = Date.now();
  for (const { id, right } of tries) {
    const had = all[id] ?? { asked: 0, missed: 0, at: 0 };
    all[id] = { asked: had.asked + 1, missed: had.missed + (right ? 0 : 1), at: now };
  }
  lastStats = { key, stats: all };
  // A round drawn before these tries would miss what they changed.
  ready.clear();
  try {
    await AsyncStorage.setItem(key, JSON.stringify(all));
  } catch {
    // The practice already happened; only the next pick is less sharp.
  }
}

const shown = (adult: boolean) => arPacks.filter((p) => adult || !p.vulgar);

/** Every word on show, once (a word can sit in two packs). */
function wordsShown(adult: boolean): ArWord[] {
  return [...new Map(shown(adult).flatMap((p) => p.words).map((w) => [w.id, w])).values()];
}

/**
 * The words she has learned here: every word of a pack she has finished, and
 * any word a practice has already asked her. A pack finished before words
 * were counted one by one lends its words its own date and one ask each.
 */
function learnedStats(scores: Record<string, PackScore>, stats: Record<string, WordStat>, adult: boolean) {
  const out = new Map<string, { word: ArWord; stat: WordStat }>();
  for (const p of shown(adult)) {
    const score = scores[p.slug];
    for (const w of p.words) {
      const own = stats[w.id];
      if (own) out.set(w.id, { word: w, stat: own });
      else if (score && !out.has(w.id)) out.set(w.id, { word: w, stat: { asked: 1, missed: 0, at: score.at ?? 0 } });
    }
  }
  return out;
}

/**
 * How much a word needs another look, higher first — the course's weakness
 * score (session.ts) said for words that have no schedule: the share of tries
 * she got wrong counts most, then a week without it, then how little it has
 * been asked at all.
 */
export function wordNeed(stat: WordStat, now = Date.now()): number {
  const days = Math.max(0, now - stat.at) / DAY_MS;
  return (stat.missed / Math.max(stat.asked, 1)) * 2 + days / 7 + 1 / Math.max(stat.asked, 1);
}

/** Words in a practice or a shuffle: five make a lesson-length round
 *  (buildLongRound, about 11–17 screens). */
export const PRACTICE_WORDS = 5;
export const SHUFFLE_WORDS = 5;
/** Fewer learned words than this and "Practice again" would be a pack replay:
 *  the Words tab doesn't offer it. */
export const PRACTICE_MIN = 4;

export async function learnedCount(scores: Record<string, PackScore>, adult: boolean): Promise<number> {
  return learnedStats(scores, await readStats(), adult).size;
}

/** The same count with no wait, when her stats were already read this session. */
export function learnedCountNow(scores: Record<string, PackScore>, adult: boolean): number | null {
  return lastStats ? learnedStats(scores, lastStats.stats, adult).size : null;
}

/** The words "Practice again" asks: the ones that need it most. */
function pickPractice(scores: Record<string, PackScore>, stats: Record<string, WordStat>, adult: boolean): ArWord[] {
  const now = Date.now();
  // A little shuffle first, so words that tie don't come back in the same
  // order every time.
  return shuffle([...learnedStats(scores, stats, adult).values()])
    .sort((a, b) => wordNeed(b.stat, now) - wordNeed(a.stat, now))
    .slice(0, PRACTICE_WORDS)
    .map((x) => x.word);
}

/**
 * The words a shuffle asks: any words on show, learned or not. The ones she
 * hasn't learned yet (`fresh`) are taught on the spot, with a card each.
 */
function pickShuffle(
  scores: Record<string, PackScore>,
  stats: Record<string, WordStat>,
  adult: boolean,
): { words: ArWord[]; fresh: Set<string> } {
  const learned = learnedStats(scores, stats, adult);
  const words = shuffle(wordsShown(adult)).slice(0, SHUFFLE_WORDS);
  return { words, fresh: new Set(words.filter((w) => !learned.has(w.id)).map((w) => w.id)) };
}

// ---------------------------------------------------------------------------
// A practice or a shuffle, drawn before the tap. The Words tab draws both as
// it shows (prepareWordRounds) and starts loading what their first screens
// need — every picture, and the clips of the first two screens — so the round
// opens on a card that is already whole. The round takes its draw
// (takeWordRound); the tab draws the next one when it comes back.
// ---------------------------------------------------------------------------

export type WordMode = 'practice' | 'shuffle';
export interface WordDraw {
  /** The words drawn; their packs give the wrong answers. */
  words: ArWord[];
  queue: PackItem[];
}

function drawRound(mode: WordMode, scores: Record<string, PackScore>, stats: Record<string, WordStat>, adult: boolean): WordDraw {
  if (mode === 'practice') {
    const words = pickPractice(scores, stats, adult);
    return { words, queue: buildLongRound([], words) };
  }
  const { words, fresh } = pickShuffle(scores, stats, adult);
  return {
    words,
    queue: buildLongRound(
      words.filter((w) => fresh.has(w.id)),
      words.filter((w) => !fresh.has(w.id)),
    ),
  };
}

const ready = new Map<string, WordDraw>();
const readyKey = (mode: WordMode, adult: boolean) => `${mode}:${adult ? 1 : 0}`;

/** The recordings a screen of a Words round plays. */
export function clipsOf(it: PackItem): string[] {
  const out =
    it.kind === 'intro'
      ? [it.word.audio, it.word.example.audio]
      : [it.item.form.audio_path, ...(it.item.group ?? []).map((f) => f.audio_path), it.item.sentence?.audio_path];
  return out.filter((p): p is string => !!p);
}

/** The pictures a screen of a Words round shows. */
export function artOf(it: PackItem): string[] {
  if (it.kind === 'intro') return [it.word.es];
  if (it.item.mode === 'picture_pick') return [it.item.form.form, ...(it.item.decoys ?? []).map((d) => d.form)];
  return [];
}

/** Draws whichever of the two rounds isn't drawn yet, and starts loading their first screens. */
export async function prepareWordRounds(scores: Record<string, PackScore>, adult: boolean): Promise<void> {
  const stats = await readStats();
  for (const mode of ['practice', 'shuffle'] as const) {
    const key = readyKey(mode, adult);
    if (ready.has(key)) continue;
    if (mode === 'practice' && learnedStats(scores, stats, adult).size < PRACTICE_MIN) continue;
    const draw = drawRound(mode, scores, stats, adult);
    if (!draw.queue.length) continue;
    ready.set(key, draw);
    preloadPackArt(draw.queue.flatMap(artOf));
    for (const it of draw.queue.slice(0, 2)) for (const clip of clipsOf(it)) void preloadAudio(clip);
  }
}

/**
 * The round to play now: the one the tab drew ahead, else a fresh draw from
 * her stats when they were read this session. Null only when they weren't —
 * the round then draws with `drawWordRound`, a moment later.
 */
export function takeWordRound(mode: WordMode, scores: Record<string, PackScore>, adult: boolean): WordDraw | null {
  const key = readyKey(mode, adult);
  const drawn = ready.get(key);
  if (drawn) {
    ready.delete(key);
    return drawn;
  }
  return lastStats ? drawRound(mode, scores, lastStats.stats, adult) : null;
}

export async function drawWordRound(mode: WordMode, scores: Record<string, PackScore>, adult: boolean): Promise<WordDraw> {
  return drawRound(mode, scores, await readStats(), adult);
}

/** The pack a word belongs to (its first, if two hold it). */
export const packOfWord = (id: string) => arPacks.find((p) => p.words.some((w) => w.id === id)) ?? null;

// ---------------------------------------------------------------------------
// How well she holds each word, for a pack's guide: strong, practising, new.
// ---------------------------------------------------------------------------

export type Strength = 'strong' | 'practicing' | 'new';

/** Right on the first try often enough, and seen lately. */
const STRONG_ASKS = 3;
const STRONG_MISS_RATE = 0.2;
/** A strong word not asked for this long slips back to practising. */
const STRONG_DAYS = 14;

/**
 * A word is new until she has met it — in a Words round, or answered in the
 * course (`fromCourse`). It is strong once she has got it right on the first
 * try at least three times, missing under a fifth, within the last two weeks;
 * anything she has met that isn't strong is still in practice. The course
 * alone never makes a word strong: the course asked it, Words hasn't yet.
 */
export function strengthOf(stat: WordStat | undefined, fromCourse: boolean, now = Date.now()): Strength {
  if (!stat) return fromCourse ? 'practicing' : 'new';
  const recent = now - stat.at < STRONG_DAYS * DAY_MS;
  const right = stat.asked - stat.missed;
  return right >= STRONG_ASKS && stat.missed / stat.asked < STRONG_MISS_RATE && recent ? 'strong' : 'practicing';
}

/** Her word stats, re-read whenever the screen comes back into focus. */
export function useWordStats(): Record<string, WordStat> | null {
  const [stats, setStats] = useState<Record<string, WordStat> | null>(null);
  useFocusEffect(
    useCallback(() => {
      let live = true;
      void readStats().then((s) => live && setStats(s));
      return () => {
        live = false;
      };
    }, []),
  );
  return stats;
}

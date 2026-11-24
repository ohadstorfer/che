import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';

import { type ArWord, arPacks } from './argentine';
import type { PackScore } from './argentine-scores';
import { shuffle } from './answers';
import { localKey } from './side-progress';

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

async function readStats(): Promise<Record<string, WordStat>> {
  try {
    const raw = await AsyncStorage.getItem(await localKey(KEY));
    return raw ? (JSON.parse(raw) as Record<string, WordStat>) : {};
  } catch {
    return {};
  }
}

/** Adds a round's first tries, word by word (true = right). */
export async function saveWordTries(tries: { id: string; right: boolean }[]): Promise<void> {
  if (!tries.length) return;
  const all = await readStats();
  const now = Date.now();
  for (const { id, right } of tries) {
    const had = all[id] ?? { asked: 0, missed: 0, at: 0 };
    all[id] = { asked: had.asked + 1, missed: had.missed + (right ? 0 : 1), at: now };
  }
  try {
    await AsyncStorage.setItem(await localKey(KEY), JSON.stringify(all));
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

export async function learnedCount(scores: Record<string, PackScore>, adult: boolean): Promise<number> {
  return learnedStats(scores, await readStats(), adult).size;
}

/** The words "Practice again" asks: the ones that need it most. */
export async function pickPractice(scores: Record<string, PackScore>, adult: boolean): Promise<ArWord[]> {
  const now = Date.now();
  // A little shuffle first, so words that tie don't come back in the same
  // order every time.
  return shuffle([...learnedStats(scores, await readStats(), adult).values()])
    .sort((a, b) => wordNeed(b.stat, now) - wordNeed(a.stat, now))
    .slice(0, PRACTICE_WORDS)
    .map((x) => x.word);
}

/**
 * The words a shuffle asks: any words on show, learned or not. The ones she
 * hasn't learned yet (`fresh`) are taught on the spot, with a card each.
 */
export async function pickShuffle(
  scores: Record<string, PackScore>,
  adult: boolean,
): Promise<{ words: ArWord[]; fresh: Set<string> }> {
  const learned = learnedStats(scores, await readStats(), adult);
  const words = shuffle(wordsShown(adult)).slice(0, SHUFFLE_WORDS);
  return { words, fresh: new Set(words.filter((w) => !learned.has(w.id)).map((w) => w.id)) };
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

import { answerWords, norm, wordsOf } from './answers';
import { clausesOf } from './course-rules/shape';
import type { Sentence } from './types';

// ---------------------------------------------------------------------------
// What was wrong with an answer: hers set against the right one, with only the
// words that differ marked, and a title that names the slip. A wrong answer
// printed whole leaves her to play spot-the-difference.
//
// It only says what it can be sure of. An answer with little in common with
// the right one gets no marks and no claim — "Incorrect", both as written.
//
// Pure — tested in scripts/course/test/answer-diff.test.mjs.
// ---------------------------------------------------------------------------

/** A run of text; `mark` is the part that differs. `br` starts a new line. */
export type DiffSpan = { text: string; mark?: boolean; br?: boolean };

export interface AnswerDiff {
  /** "You missed one word" — or null when no one thing describes it. */
  title: string | null;
  /** Right words in the wrong order: nothing of hers to strike out. */
  moved?: boolean;
  given: DiffSpan[];
  target: DiffSpan[];
  /** Her words (letters, for a single word) that are wrong, by position. */
  wrong: number[];
  /** Words she left out, and the position on her line each belongs before. */
  missing: { at: number; text: string }[];
}

type Unit = { text: string; key: string; head: string; core: string; tail: string; br: boolean };

/** Text as words to compare and to print: a dialogue's dashes become lines. */
function unitsOf(text: string): Unit[] {
  const out: Unit[] = [];
  let br = false;
  for (const raw of wordsOf(text)) {
    if (raw.startsWith('—') && out.length) br = true;
    const word = raw.replace(/^—/, '');
    const key = norm(word);
    if (!key) {
      // Punctuation standing alone belongs to the word before it.
      if (word && out.length) out[out.length - 1].tail += ` ${word}`;
      continue;
    }
    const [, head, core, tail] = word.match(/^([^\p{L}\p{N}]*)(.*?)([^\p{L}\p{N}]*)$/u)!;
    out.push({ text: word, key, head, core, tail, br });
    br = false;
  }
  return out;
}

/** Which of `a` and `b` line up, as pairs, in order (longest common run). */
function align(a: string[], b: string[]): [number, number][] {
  const len = a.map(() => b.map(() => 0));
  const at = (i: number, j: number) => len[i]?.[j] ?? 0;
  for (let i = a.length - 1; i >= 0; i--) {
    for (let j = b.length - 1; j >= 0; j--) {
      len[i][j] = a[i] === b[j] ? at(i + 1, j + 1) + 1 : Math.max(at(i + 1, j), at(i, j + 1));
    }
  }
  const pairs: [number, number][] = [];
  for (let i = 0, j = 0; i < a.length && j < b.length; ) {
    if (a[i] === b[j]) pairs.push([i++, j++]);
    else if (at(i + 1, j) >= at(i, j + 1)) i++;
    else j++;
  }
  return pairs;
}

/** Edits between two runs: the size of every gap between what lines up. */
const gapsOf = (pairs: [number, number][], a: number, b: number) => {
  const gaps: { a0: number; a1: number; b0: number; b1: number }[] = [];
  let i = 0;
  let j = 0;
  for (const [x, y] of [...pairs, [a, b] as [number, number]]) {
    if (x > i || y > j) gaps.push({ a0: i, a1: x, b0: j, b1: y });
    i = x + 1;
    j = y + 1;
  }
  return gaps;
};

const cost = (gaps: ReturnType<typeof gapsOf>) =>
  gaps.reduce((n, g) => n + Math.max(g.a1 - g.a0, g.b1 - g.b0), 0);

const range = (from: number, to: number) => Array.from({ length: to - from }, (_, i) => from + i);

const NUMBER = ['zero', 'one', 'two', 'three', 'four', 'five', 'six'];
const count = (n: number, noun: string) => `${NUMBER[n] ?? n} ${noun}${n === 1 ? '' : 's'}`;
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

function print(units: Unit[], marked: Set<number>): DiffSpan[] {
  const out: DiffSpan[] = [];
  units.forEach((u, i) => {
    const gap = i && !u.br ? ' ' : '';
    if (!marked.has(i)) out.push({ text: gap + u.text, ...(u.br ? { br: true } : {}) });
    else {
      // The space and the punctuation aren't what she got wrong.
      if (gap + u.head || u.br) out.push({ text: gap + u.head, ...(u.br ? { br: true } : {}) });
      out.push({ text: u.core, mark: true });
      if (u.tail) out.push({ text: u.tail });
    }
  });
  return out;
}

/** One word against one word, by its letters. */
function spelling(given: Unit, target: Unit): AnswerDiff | null {
  const letters = (u: Unit) => [...u.core.normalize('NFC')];
  const a = letters(given);
  const b = letters(target);
  const gaps = gapsOf(align(a.map(norm), b.map(norm)), a.length, b.length);
  const off = cost(gaps);
  // Two letters in a short word is another word, not a slip in this one.
  if (!off || off > (b.length >= 7 ? 2 : 1) || b.length < 3) return null;
  const wrong = gaps.flatMap((g) => range(g.a0, g.a1));
  const right = gaps.flatMap((g) => range(g.b0, g.b1));
  const spans = (u: Unit, chars: string[], marks: number[]) => [
    ...(u.head ? [{ text: u.head }] : []),
    ...chars.map((text, i) => (marks.includes(i) ? { text, mark: true } : { text })),
    ...(u.tail ? [{ text: u.tail }] : []),
  ];
  return {
    title: `${cap(count(off, 'letter'))} ${off === 1 ? 'is' : 'are'} off`,
    given: spans(given, a, wrong),
    target: spans(target, b, right),
    wrong,
    missing: [],
  };
}

function diffOne(given: Unit[], target: Unit[]): AnswerDiff & { cost: number } {
  const a = given.map((u) => u.key);
  const b = target.map((u) => u.key);
  const pairs = align(a, b);
  const gaps = gapsOf(pairs, a.length, b.length);
  const total = cost(gaps);
  const plain = { title: null, given: print(given, new Set()), target: print(target, new Set()), wrong: [], missing: [], cost: total };
  if (!total) return plain;

  if (a.length === 1 && b.length === 1) {
    const s = spelling(given[0], target[0]);
    return s ? { ...s, cost: total } : plain;
  }

  // The same words in another order. A swap marks every word that stands in
  // the wrong place; one word carried across the line marks only that word.
  if (a.length === b.length && [...a].sort().join('\n') === [...b].sort().join('\n')) {
    const off = range(0, a.length).filter((i) => a[i] !== b[i]);
    const lined = (side: 0 | 1) => new Set(pairs.map((p) => p[side]));
    const [la, lb] = [lined(0), lined(1)];
    const swap = off.length <= 3;
    const wrong = swap ? off : range(0, a.length).filter((i) => !la.has(i));
    const right = swap ? off : range(0, b.length).filter((i) => !lb.has(i));
    return {
      title: 'Check the word order',
      moved: true,
      given: print(given, new Set(wrong)),
      target: print(target, new Set(right)),
      wrong,
      missing: [],
      cost: total,
    };
  }

  // Less than half in common: marking the rest would paint the sentence.
  if (pairs.length * 2 < Math.max(a.length, b.length)) return plain;

  const wrong = gaps.flatMap((g) => range(g.a0, g.a1));
  const right = gaps.flatMap((g) => range(g.b0, g.b1));
  const title = !wrong.length
    ? `You missed ${count(right.length, 'word')}`
    : !right.length
      ? `${cap(count(wrong.length, 'extra word'))}`
      : gaps.every((g) => g.a1 - g.a0 === g.b1 - g.b0)
        ? `${cap(count(total, 'word'))} ${total === 1 ? 'is' : 'are'} different`
        : null;
  return {
    title,
    given: print(given, new Set(wrong)),
    target: print(target, new Set(right)),
    wrong,
    missing: gaps.flatMap((g) => (g.a0 === g.a1 ? range(g.b0, g.b1).map((j) => ({ at: g.a0, text: target[j].core })) : [])),
    cost: total,
  };
}

/** Her answer against the nearest of the right ones; a tie goes to the one
 *  written first. */
export function diffAnswer(given: string, targets: string[]): AnswerDiff | null {
  // Tiles are dealt in lower case; her line is printed as it was drawn, with
  // its capital, so the case is never a difference she has to wonder about.
  const capital = /^[^\p{L}\p{N}]*\p{Lu}/u.test(targets[0] ?? '');
  const mine = unitsOf(capital ? given.replace(/\p{L}/u, (c) => c.toLocaleUpperCase('es')) : given);
  let best: ReturnType<typeof diffOne> | null = null;
  for (const t of targets) {
    const units = unitsOf(t);
    if (!units.length) continue;
    const d = diffOne(mine, units);
    if (!best || d.cost < best.cost) best = d;
  }
  if (!best) return null;
  const { cost: _, ...diff } = best;
  return diff;
}

/** A sentence build against everything the sentence accepts — of the other
 *  ways to say it, only those her tiles could spell. An accepted answer is not
 *  one to teach: "croissants" passes for medialunas, and is never shown as the
 *  correct answer to someone who was dealt "medialunas". */
export function diffSentence(
  placed: string[],
  sentence: Sentence,
  { byEar = false, side = 'es', tiles }: { byEar?: boolean; side?: 'es' | 'en'; tiles: string[] },
) {
  const [written, others] =
    side === 'en' ? [sentence.en, sentence.en_alt] : [sentence.es, byEar ? [] : sentence.es_alt];
  const dealt = tiles.flatMap(answerWords);
  const dealtHas = (text: string) => {
    const left = [...dealt];
    return answerWords(text).every((w) => {
      const at = left.indexOf(w);
      if (at >= 0) left.splice(at, 1);
      return at >= 0;
    });
  };
  return diffAnswer(placed.join(' '), [written, ...others.filter(dealtHas)]);
}

/** Text a dialogue is printed as: a line a speaker, its dashes off. */
export const inLines = (text: string) =>
  text.includes('—') ? text.split('—').map((p) => p.trim()).filter(Boolean).join('\n') : text;

/** The English of one clause of a sentence, or null when the English is cut
 *  into other pieces than the Spanish and no piece can be trusted to match. */
export function clauseEnglish(sentence: Pick<Sentence, 'es' | 'en'>, clause: number): string | null {
  const en = clausesOf(sentence.en);
  return en.length === clausesOf(sentence.es).length ? (en[clause]?.replace(/^—\s*/, '') ?? null) : null;
}

import type { ImageSourcePropType } from 'react-native';

import { pastel } from './theme';

// ---------------------------------------------------------------------------
// Figuritas — the profile's sticker album. Each track is one number she
// already has (levels finished, best streak, words, minutes with Pancho,
// lessons); each tier of it is a sticker. The album shows the best sticker of
// every track and, beside it, the empty slot of the next one with how close
// she is, so there is always one in reach.
// ---------------------------------------------------------------------------

export interface FiguritaInput {
  /** Levels (A1, A2, …) whose every lesson is behind her. */
  bandsDone: string[];
  /** All the levels of the course, in order. */
  bands: string[];
  /** How far through the level she is in now, 0..1. */
  bandProgress: number;
  bestStreak: number;
  words: number;
  hablarMinutes: number;
  lessons: number;
}

export interface Figurita {
  key: string;
  label: string;
  art: ImageSourcePropType;
  tone: string;
}

export interface NextFigurita {
  key: string;
  label: string;
  /** Where she is now, as the slot prints it ("2,756", "B1"). */
  now: string;
  /** 0..1 */
  progress: number;
}

export interface Album {
  earned: Figurita[];
  next: NextFigurita[];
  /** Stickers earned and the album's size, every tier counted. */
  have: number;
  total: number;
}

const ART = {
  A1: require('@/assets/images/capybara/capybara-saludando-figure.webp'),
  A2: require('@/assets/images/capybara/capybara-facturas-figure.webp'),
  B1: require('@/assets/images/capybara/capybara-mate-figure.webp'),
  B2: require('@/assets/images/capybara/capybara-tango-figure.webp'),
  streak: require('@/assets/images/objects/asado-figure.webp'),
  words: require('@/assets/images/onboarding/book.webp'),
  hablar: require('@/assets/images/onboarding/phone.webp'),
  lessons: require('@/assets/images/objects/medialuna-figure.webp'),
} as const;

const TONES = [pastel.sage, pastel.butter, pastel.lav, pastel.peach, pastel.sky];

const n = (v: number) => v.toLocaleString('en-US');
const hours = (min: number) => `${Math.floor(min / 60)} h${min % 60 ? ` ${min % 60}` : ''}`;

interface Track {
  key: string;
  art: ImageSourcePropType;
  tiers: number[];
  value: number;
  label: (tier: number) => string;
  now: (value: number) => string;
}

export function album(input: FiguritaInput): Album {
  const tracks: Track[] = [
    {
      key: 'streak',
      art: ART.streak,
      tiers: [7, 30, 100, 365],
      value: input.bestStreak,
      label: (t) => `${t}-day streak`,
      now: (v) => `Best ${v}`,
    },
    {
      key: 'words',
      art: ART.words,
      tiers: [100, 500, 1000, 2500, 5000],
      value: input.words,
      label: (t) => `${n(t)} words`,
      now: n,
    },
    {
      key: 'hablar',
      art: ART.hablar,
      tiers: [60, 300, 600, 1200, 3000],
      value: input.hablarMinutes,
      label: (t) => `${t / 60} h with Pancho`,
      now: (v) => (v < 60 ? `${v} min` : hours(v)),
    },
    {
      key: 'lessons',
      art: ART.lessons,
      tiers: [10, 100, 500, 1000, 2000, 3000],
      value: input.lessons,
      label: (t) => `${n(t)} lessons`,
      now: n,
    },
  ];

  const earned: Figurita[] = [];
  const next: NextFigurita[] = [];
  let have = 0;
  let total = 0;

  // Levels: one sticker per level finished, each with its own Pancho.
  const doneBands = input.bands.filter((b) => input.bandsDone.includes(b));
  have += doneBands.length;
  total += input.bands.length;
  doneBands.forEach((b, i) =>
    earned.push({ key: `band-${b}`, label: `${b} done`, art: ART[b as keyof typeof ART] ?? ART.B2, tone: TONES[i % TONES.length] }),
  );
  const nextBand = input.bands.find((b) => !input.bandsDone.includes(b));
  if (nextBand) next.push({ key: `band-${nextBand}`, label: `${nextBand} done`, now: `${Math.round(input.bandProgress * 100)}%`, progress: input.bandProgress });

  tracks.forEach((t, ti) => {
    const got = t.tiers.filter((tier) => t.value >= tier);
    have += got.length;
    total += t.tiers.length;
    if (got.length) {
      const top = got[got.length - 1];
      earned.push({ key: `${t.key}-${top}`, label: t.label(top), art: t.art, tone: TONES[(ti + 3) % TONES.length] });
    }
    const goal = t.tiers.find((tier) => t.value < tier);
    if (goal) next.push({ key: `${t.key}-${goal}`, label: t.label(goal), now: t.now(t.value), progress: t.value / goal });
  });

  // The closest slot first.
  next.sort((a, b) => b.progress - a.progress);
  return { earned, next, have, total };
}

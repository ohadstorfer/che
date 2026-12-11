import { loadCourse, loadProgress, currentIndex, peekCourse, type PathLesson } from './course';
import { localDateStr } from './dates';
import { all } from './fetch-all';
import { readSnapshot, writeSnapshot } from './snapshot';
import { supabase } from './supabase';

// ---------------------------------------------------------------------------
// The profile's numbers — read straight off what the app already writes.
//
// Time is the study clock (study-time.ts): every study screen — course,
// Pancho, Words, culture — writes how long it was in front. Days from before
// the clock existed fall back to the rounds she finished and the Hablar calls
// she made; a day takes whichever is larger, so the two never add up twice.
// Each round and call is capped, so one left open overnight is a long class,
// not nine hours.
// ---------------------------------------------------------------------------

/** The most one round or one call can add: past this she walked away. */
const MAX_ROUND_MIN = 30;
const MAX_CALL_MIN = 30;

export interface ProfileStats {
  /** The last seven local dates, oldest first, today last. */
  days: string[];
  /** Minutes studied on each of those days. */
  minutes: number[];
  /** Minutes on the phone with Pancho, all time. */
  hablarMinutes: number;
  /** Word forms she has met in the course. */
  words: number;
  /** Lessons finished. */
  lessons: number;
  /** How far down the whole road she is, 0..1. */
  progress: number;
  /** Where her step is: the section and unit the path shows. */
  place: Place | null;
  /** The course split by level (A1…B2), in order. */
  bands: BandSpan[];
  /** When these numbers were counted (ISO), so an old copy can say so. */
  savedAt: string;
}

export interface Place {
  /** "Section 12", "Unit 5 of 26". */
  section: number;
  sections: number;
  unit: number;
  units: number;
  /** 'B2'. */
  band: string;
}

export interface BandSpan {
  band: string;
  /** Its share of the whole road, 0..1. */
  share: number;
  /** How much of it is behind her, 0..1. */
  done: number;
}

const bandOf = (cefr: string | null | undefined) => String(cefr ?? '').slice(0, 2).toUpperCase() || 'A1';

/** Section, unit and level of her step, and how far through each level she is. */
export function placeOn(path: PathLesson[], current: number): { place: Place | null; bands: BandSpan[] } {
  if (!path.length) return { place: null, bands: [] };
  const at = path[Math.min(current, path.length - 1)];
  const sectionIds = new Set(path.map((l) => l.section.id));
  const unitIds = new Set(path.filter((l) => l.section.id === at.section.id).map((l) => l.unit.id));
  const spans = new Map<string, { first: number; count: number }>();
  for (const l of path) {
    const b = bandOf(l.section.cefr);
    const span = spans.get(b);
    if (span) span.count++;
    else spans.set(b, { first: l.index, count: 1 });
  }
  return {
    place: {
      section: at.section.ordinal,
      sections: sectionIds.size,
      unit: at.unit.ordinal,
      units: unitIds.size,
      band: bandOf(at.section.cefr),
    },
    bands: [...spans].map(([band, { first, count }]) => ({
      band,
      share: count / path.length,
      done: Math.max(0, Math.min(1, (current - first) / count)),
    })),
  };
}

/** The last `n` local dates, oldest first, today last. */
export function lastDays(n = 7, now = new Date()): string[] {
  return Array.from({ length: n }, (_, i) =>
    localDateStr(new Date(now.getFullYear(), now.getMonth(), now.getDate() - (n - 1 - i))),
  );
}

const minutesBetween = (from: string, to: string | null, cap: number, minus = 0) => {
  if (!to) return 0;
  const ms = new Date(to).getTime() - new Date(from).getTime() - minus * 1000;
  return Math.max(0, Math.min(cap, ms / 60_000));
};

type RoundRow = { id: string; local_date: string; started_at: string; finished_at: string | null };
type ClockRow = { id: string; local_date: string; seconds: number };
type CallRow = {
  id: string;
  local_date: string;
  started_at: string;
  ended_at: string | null;
  paused_seconds: number | null;
};

// The last numbers counted this launch, and the count under way — so the page
// paints at once when she comes back, and a count started early (the avatar's
// press) is the one the page waits on, not a second.
const latest = new Map<string, ProfileStats>();
const counting = new Map<string, Promise<ProfileStats>>();

/** This launch's last numbers, without waiting: what the page's first frame shows. */
export const profileStatsNow = (userId: string) => latest.get(userId) ?? null;

/** Starts the count ahead of the page (the avatar's press); never throws. */
export function prefetchProfileStats(userId: string) {
  fetchProfileStats(userId).catch(() => {});
}

export function fetchProfileStats(userId: string): Promise<ProfileStats> {
  const going = counting.get(userId);
  if (going) return going;
  const count = countProfileStats(userId)
    .then((stats) => {
      latest.set(userId, stats);
      return stats;
    })
    .finally(() => counting.delete(userId));
  counting.set(userId, count);
  return count;
}

async function countProfileStats(userId: string): Promise<ProfileStats> {
  const days = lastDays(7);
  const [clock, rounds, calls, words, course, done] = await Promise.all([
    all<ClockRow>(() =>
      supabase
        .from('study_time')
        .select('id, local_date, seconds')
        .eq('user_id', userId)
        .gte('local_date', days[0])
        .order('id'),
    ),
    all<RoundRow>(() =>
      supabase
        .from('rounds')
        .select('id, local_date, started_at, finished_at')
        .eq('user_id', userId)
        .gte('local_date', days[0])
        .not('finished_at', 'is', null)
        .order('id'),
    ),
    // Every call, for the all-time total; the week's share is taken from the same rows.
    all<CallRow>(() =>
      supabase
        .from('conversations')
        .select('id, local_date, started_at, ended_at, paused_seconds')
        .eq('user_id', userId)
        .not('ended_at', 'is', null)
        .order('id'),
    ),
    supabase.from('form_states').select('id', { count: 'exact', head: true }).eq('user_id', userId),
    peekCourse().then((c) => c ?? loadCourse()),
    loadProgress(userId),
  ]);
  if (words.error) throw new Error(words.error.message);

  const byDay = new Map(days.map((d) => [d, 0]));
  for (const r of rounds) {
    if (byDay.has(r.local_date)) byDay.set(r.local_date, byDay.get(r.local_date)! + minutesBetween(r.started_at, r.finished_at, MAX_ROUND_MIN));
  }
  let hablarMinutes = 0;
  for (const c of calls) {
    const m = minutesBetween(c.started_at, c.ended_at, MAX_CALL_MIN, c.paused_seconds ?? 0);
    hablarMinutes += m;
    if (byDay.has(c.local_date)) byDay.set(c.local_date, byDay.get(c.local_date)! + m);
  }

  // The clock's minutes per day; a day takes the larger of the two counts.
  const clockByDay = new Map<string, number>();
  for (const c of clock) clockByDay.set(c.local_date, (clockByDay.get(c.local_date) ?? 0) + c.seconds / 60);
  for (const d of days) byDay.set(d, Math.max(byDay.get(d) ?? 0, clockByDay.get(d) ?? 0));

  const path = course.path;
  const current = currentIndex(path, done);
  const stats: ProfileStats = {
    days,
    // Any practice at all shows as at least a minute, so a short day still gets its bar.
    minutes: days.map((d) => {
      const m = byDay.get(d) ?? 0;
      return m > 0 ? Math.max(1, Math.round(m)) : 0;
    }),
    hablarMinutes: Math.round(hablarMinutes),
    words: words.count ?? 0,
    lessons: done.size,
    progress: path.length ? current / path.length : 0,
    ...placeOn(path, current),
    savedAt: new Date().toISOString(),
  };
  writeSnapshot(SNAPSHOT, userId, stats);
  return stats;
}

/** The phone's last copy, so the page opens filled in. */
export const peekProfileStats = async (userId: string) =>
  latest.get(userId) ?? (await readSnapshot<ProfileStats>(SNAPSHOT, userId));

/** v2: the shape gained place, bands and savedAt; the old copy is passed over. */
const SNAPSHOT = 'profile-stats-2';

import { currentIndex, loadCourse, peekCourse } from './course';
import { all } from './fetch-all';
import { readSnapshot, writeSnapshot } from './snapshot';
import { supabase } from './supabase';
import type { Section } from './types';

// ---------------------------------------------------------------------------
// Her progress, as Account shows it: where she is, and what she has actually
// done, apart from what a placement or jump test let her skip.
//
// A test that skips sections credits every lesson before the unit she lands on
// (passed_by 'placement') and gives every word of those units a state, so
// review brings them back (apply_placement). Counted with the rest, a learner
// who jumps ahead "has done" hundreds of lessons and "learned" thousands of
// words she has never seen. Here they are counted apart.
// ---------------------------------------------------------------------------

/** Words of skipped units she has not practiced yet (my_skipped_forms). Empty
 *  when the server can't say, so a failure only means nothing is set apart. */
export async function loadSkippedForms(): Promise<Set<string>> {
  const { data, error } = await supabase.rpc('my_skipped_forms');
  if (error || !Array.isArray(data)) return new Set();
  return new Set(data as string[]);
}

export interface ProgressSummary {
  /** The section of the lesson she is on; the last one once the course is done. */
  section: Section | null;
  /** Lessons of that section behind her (a test's skips included: they move
   *  her along the road), and how many it has. */
  sectionDone: number;
  sectionTotal: number;
  lessonsDone: number;
  lessonsSkipped: number;
  /** Words she has met in a lesson or a review. */
  wordsPracticed: number;
  wordsSkipped: number;
}

// The last summary counted this launch, and the count under way: Account
// paints at once when she comes back, and a count started early (the gear's
// press) is the one the page waits on, not a second.
const latest = new Map<string, ProgressSummary>();
const counting = new Map<string, Promise<ProgressSummary>>();

/** This launch's last summary, without waiting: what Account's first frame shows. */
export const progressSummaryNow = (userId: string) => latest.get(userId) ?? null;

/** The phone's last copy, for a cold start; never the truth. */
export const peekProgressSummary = async (userId: string) =>
  latest.get(userId) ?? (await readSnapshot<ProgressSummary>(SNAPSHOT, userId));

/** Starts the count ahead of the page; never throws. */
export function prefetchProgressSummary(userId: string) {
  loadProgressSummary(userId).catch(() => {});
}

export function loadProgressSummary(userId: string): Promise<ProgressSummary> {
  const going = counting.get(userId);
  if (going) return going;
  const count = countProgressSummary(userId)
    .then((summary) => {
      latest.set(userId, summary);
      writeSnapshot(SNAPSHOT, userId, summary);
      return summary;
    })
    .finally(() => counting.delete(userId));
  counting.set(userId, count);
  return count;
}

/** v2: gained sectionDone and sectionTotal; the old copy is passed over. */
const SNAPSHOT = 'progress-summary-2';

async function countProgressSummary(userId: string): Promise<ProgressSummary> {
  const [course, rows, words, skipped] = await Promise.all([
    // The phone's copy of the course: where she is doesn't wait on a version check.
    peekCourse().then((c) => c ?? loadCourse()),
    all<{ lesson_id: string; passed: boolean | null; passed_by: string | null }>(
      () => supabase.from('lesson_progress').select('lesson_id, passed, passed_by').eq('user_id', userId).order('lesson_id'),
      // Same rows, same remembered page count as the course's own read (course.ts).
      { remember: `lesson_progress:${userId}` },
    ),
    // Counted by the database: fetching the rows to count them capped at 1,000.
    supabase.from('form_states').select('form_id', { count: 'exact', head: true }).eq('user_id', userId),
    loadSkippedForms(),
  ]);
  if (words.error) throw new Error(words.error.message);

  const passed = rows.filter((r) => r.passed !== false);
  const lessonsSkipped = passed.filter((r) => r.passed_by === 'placement').length;
  const done = new Set(passed.map((r) => r.lesson_id));
  const at = currentIndex(course.path, done);
  const section = (course.path[at] ?? course.path[course.path.length - 1])?.section ?? null;
  const inSection = section ? course.path.filter((l) => l.section.id === section.id) : [];

  return {
    section,
    sectionDone: inSection.filter((l) => done.has(l.id)).length,
    sectionTotal: inSection.length,
    lessonsDone: passed.length - lessonsSkipped,
    lessonsSkipped,
    wordsPracticed: Math.max((words.count ?? 0) - skipped.size, 0),
    wordsSkipped: skipped.size,
  };
}

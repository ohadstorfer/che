import { currentIndex, loadCourse } from './course';
import { all } from './fetch-all';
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
  lessonsDone: number;
  lessonsSkipped: number;
  /** Words she has met in a lesson or a review. */
  wordsPracticed: number;
  wordsSkipped: number;
}

export async function loadProgressSummary(userId: string): Promise<ProgressSummary> {
  const [course, rows, words, skipped] = await Promise.all([
    loadCourse(),
    all<{ lesson_id: string; passed: boolean | null; passed_by: string | null }>(() =>
      supabase.from('lesson_progress').select('lesson_id, passed, passed_by').eq('user_id', userId).order('lesson_id'),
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

  return {
    section,
    lessonsDone: passed.length - lessonsSkipped,
    lessonsSkipped,
    wordsPracticed: Math.max((words.count ?? 0) - skipped.size, 0),
    wordsSkipped: skipped.size,
  };
}

// When we ask her something (review-prompt.ts does the asking), pure so the
// rules can be tested away from the phone:
// - the store's rating sheet, after a win;
// - our own "How's Posta going?" check-in, after a hard moment or a while away.
// The two never meet: never the same day, and her answer to the check-in never
// changes whether the store's sheet comes (that would be review gating, banned
// by Google and Apple).

export type ReviewMoment = 'unit_check' | 'streak_milestone' | 'perfect_lesson';

/** Streak lengths worth a celebration big enough to ask after. */
export const REVIEW_STREAKS = [7, 14, 30, 50, 100, 200, 365];

export interface FinishedRound {
  kind: string;
  /** An admin preview, not her own progress. */
  preview: boolean;
  passedCheck: boolean;
  streak: number;
  previous: number;
  accuracy: number | null;
}

/** The win a finished round was, if any, biggest first. */
export function reviewMoment(r: FinishedRound): ReviewMoment | null {
  if (r.preview) return null;
  if (r.passedCheck) return 'unit_check';
  if (r.streak !== r.previous && REVIEW_STREAKS.includes(r.streak)) return 'streak_milestone';
  if (r.kind === 'lesson' && r.accuracy === 100) return 'perfect_lesson';
  return null;
}

const DAY = 24 * 60 * 60 * 1000;
/** Different days with a finished lesson (or this streak) before the first ask. */
export const LEARNING_DAYS = 3;
/** Between two asks: Apple shows at most 3 a year, Google about one a month. */
export const GAP = 120 * DAY;
export const PER_YEAR = 3;
/** After another ask of ours (the widget promo). */
export const QUIET_AFTER_OTHER_ASK = DAY;

export interface ReviewState {
  /** When we asked, newest last (whether the store showed it or not). */
  asks: number[];
  /** Local dates with a finished lesson, the last few. */
  days: string[];
  /** Our last other ask (the widget promo, the check-in). */
  otherAt: number;
  /** When the check-in went up, newest last. */
  checkins?: number[];
  /** The first-week check-in has been asked (it is asked once, ever). */
  weekOne?: boolean;
}

/** Whether a win now may be followed by the store's sheet. Pure, for tests. */
export function reviewDue(state: ReviewState, streak: number, now = Date.now()): boolean {
  if (state.days.length < LEARNING_DAYS && streak < LEARNING_DAYS) return false;
  if (now - state.otherAt < QUIET_AFTER_OTHER_ASK) return false;
  const last = state.asks[state.asks.length - 1];
  if (last != null && now - last < GAP) return false;
  return state.asks.filter((at) => now - at < 365 * DAY).length < PER_YEAR;
}

// --- the check-in ------------------------------------------------------------

export type CheckInMoment = 'check_retry' | 'comeback' | 'week_one';

/** Days without a lesson before a lesson counts as coming back. */
export const COMEBACK_DAYS = 4;
/** Different days with a lesson for the first-week check-in. */
export const WEEK_ONE_DAYS = 4;
/** Between two check-ins. */
export const CHECKIN_GAP = 30 * DAY;

export interface CheckInRound {
  /** A unit check she has now failed this many times in a row (0: not a failed check). */
  failedCheckAttempts: number;
  /** Days since her last lesson before this one (null: no earlier lesson on this phone). */
  gapDays: number | null;
  /** Different days with a lesson, this one included. */
  learningDays: number;
}

/** The moment a finished round is for the check-in, if any, most telling first. */
export function checkInMoment(r: CheckInRound, state: Pick<ReviewState, 'weekOne'>): CheckInMoment | null {
  if (r.failedCheckAttempts >= 2) return 'check_retry';
  if (r.gapDays != null && r.gapDays >= COMEBACK_DAYS) return 'comeback';
  if (!state.weekOne && r.learningDays >= WEEK_ONE_DAYS) return 'week_one';
  return null;
}

/**
 * Whether the check-in may go up now: only where the chat with the team is open
 * (it is where a "not great" goes), a day away from any other ask of ours or
 * the store's sheet, and a month after the last check-in.
 */
export function checkInDue(state: ReviewState, chatOpen: boolean, now = Date.now()): boolean {
  if (!chatOpen) return false;
  if (now - state.otherAt < QUIET_AFTER_OTHER_ASK) return false;
  const lastAsk = state.asks[state.asks.length - 1];
  if (lastAsk != null && now - lastAsk < QUIET_AFTER_OTHER_ASK) return false;
  const checkins = state.checkins ?? [];
  const last = checkins[checkins.length - 1];
  return last == null || now - last >= CHECKIN_GAP;
}

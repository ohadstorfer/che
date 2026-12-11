import AsyncStorage from '@react-native-async-storage/async-storage';
import * as StoreReview from 'expo-store-review';
import { Linking, Platform } from 'react-native';

import { APPLE_APP_ID } from './billing-shared';
import { localDateStr } from './dates';
import {
  checkInDue,
  checkInMoment,
  PER_YEAR,
  reviewDue,
  type CheckInMoment,
  type ReviewState,
} from './review-rules';

export { reviewMoment, type CheckInMoment, type ReviewMoment } from './review-rules';

// ---------------------------------------------------------------------------
// The store's own rating sheet (Apple's and Google's, never one of ours),
// asked for right after a win, once she is back on the course.
//
// The stores' rules (2026-12): use only their sheet; ask no question before it
// ("Enjoying Posta?" is banned on Play and in Apple's 5.6.1); never open it
// from a button (the quota may show nothing, so a button opens the store page
// instead: openStoreReviewPage); never mid-task, never at launch. Apple shows
// it at most 3 times a year per device, Google on an unpublished quota of
// about one a month, and either may show nothing at all, so we can't know
// whether she saw it. These rules only keep us from spending the asks badly:
//
// - Who: someone who has lived with the app, 3 different days with a finished
//   lesson (or a streak of 3). Not account age: most reach their first unit
//   check on day 0, before they know whether they like it.
// - When: a passed unit check, a big streak day or a perfect lesson
//   (review-rules.ts), after its celebration, back on the course.
// - How often: 120 days apart, 3 a year at most; never the same day as
//   another ask of ours (the widget promo).
// ---------------------------------------------------------------------------

const KEY = 'che.review';
/** Before 2026-12-10: { at, version } of the one ask so far. */
const OLD_KEY = 'che.review-asked';

/** Lets the course settle in before the sheet slides over it. */
const ASK_DELAY_MS = 800;

async function load(): Promise<ReviewState> {
  const state: ReviewState = { asks: [], days: [], otherAt: 0 };
  try {
    const raw = await AsyncStorage.getItem(KEY);
    if (raw) return { ...state, ...(JSON.parse(raw) as Partial<ReviewState>) };
    const old = await AsyncStorage.getItem(OLD_KEY);
    if (old) {
      const at = (JSON.parse(old) as { at?: number }).at;
      if (typeof at === 'number') state.asks.push(at);
    }
  } catch {
    // A fresh start just asks a little later.
  }
  return state;
}

const save = (state: ReviewState) => AsyncStorage.setItem(KEY, JSON.stringify(state)).catch(() => {});

export interface LearningDay {
  /** Days since her last lesson day before today (null: none on this phone). */
  gapDays: number | null;
  /** Different days with a lesson, today included. */
  learningDays: number;
}

const dayNumber = (date: string) => Math.round(Date.parse(`${date}T00:00:00Z`) / (24 * 60 * 60 * 1000));

/** A lesson was saved today: one more day she has lived with the app. */
export async function noteLearningDay(): Promise<LearningDay> {
  const today = localDateStr();
  if (Platform.OS === 'web') return { gapDays: null, learningDays: 0 };
  const state = await load();
  // The list keeps the last 10: past that, what matters is "plenty".
  if (state.days.includes(today)) return { gapDays: null, learningDays: state.days.length };
  const last = state.days[state.days.length - 1];
  state.days = [...state.days, today].slice(-10);
  await save(state);
  return { gapDays: last ? dayNumber(today) - dayNumber(last) : null, learningDays: state.days.length };
}

/** Another ask of ours went up (the widget promo): the review waits a day. */
export async function noteOtherAsk(): Promise<void> {
  if (Platform.OS === 'web') return;
  const state = await load();
  state.otherAt = Date.now();
  await save(state);
}

/**
 * After a win, once she is back on the course: asks the store for its rating
 * sheet if it's time. Resolves true when it asked (the store may still have
 * shown nothing). Never throws.
 */
export async function maybeAskForReview(streak: number): Promise<boolean> {
  if (Platform.OS === 'web' || process.env.EXPO_PUBLIC_DEMO === '1') return false;
  try {
    const state = await load();
    if (!reviewDue(state, streak)) return false;
    if (!(await StoreReview.isAvailableAsync())) return false;
    // Written first: a sheet the store chose not to show still counts as asked.
    await save({ ...state, asks: [...state.asks, Date.now()].slice(-PER_YEAR) });
    await new Promise((r) => setTimeout(r, ASK_DELAY_MS));
    await StoreReview.requestReview();
    return true;
  } catch {
    return false;
  }
}

/**
 * After a round, back on the course: whether our own "How's Posta going?"
 * check-in should go up now, and for which moment. Counts it as shown (the
 * caller shows it). Never on a day the store's sheet was asked for.
 */
export async function maybeCheckIn(
  round: { failedCheckAttempts: number } & LearningDay,
  chatOpen: boolean,
): Promise<CheckInMoment | null> {
  if (Platform.OS === 'web' || process.env.EXPO_PUBLIC_DEMO === '1') return null;
  try {
    const state = await load();
    const moment = checkInMoment(round, state);
    if (!moment || !checkInDue(state, chatOpen)) return null;
    const now = Date.now();
    await save({
      ...state,
      otherAt: now,
      checkins: [...(state.checkins ?? []), now].slice(-5),
      weekOne: state.weekOne || moment === 'week_one',
    });
    return moment;
  } catch {
    return null;
  }
}

const PLAY_ID = 'app.posta.android';

/** For a "Rate Posta" button: the store page itself, never the quota'd sheet. */
export async function openStoreReviewPage(): Promise<void> {
  const url =
    Platform.OS === 'ios'
      ? `https://apps.apple.com/app/id${APPLE_APP_ID}?action=write-review`
      : `market://details?id=${PLAY_ID}&showAllReviews=true`;
  try {
    await Linking.openURL(url);
  } catch {
    await Linking.openURL(`https://play.google.com/store/apps/details?id=${PLAY_ID}&showAllReviews=true`).catch(() => {});
  }
}

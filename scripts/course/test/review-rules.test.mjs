// When the store's rating sheet may follow a win (src/lib/review-rules.ts).
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { checkInDue, checkInMoment, reviewDue, reviewMoment } from '../../../src/lib/review-rules.ts';

const DAY = 24 * 60 * 60 * 1000;
const NOW = Date.parse('2026-12-10T18:00:00Z');
const lived = { asks: [], days: ['2026-12-01', '2026-12-04', '2026-12-10'], otherAt: 0 };
const round = { kind: 'lesson', preview: false, passedCheck: false, streak: 3, previous: 2, accuracy: 80 };

test('not before 3 different days with a lesson, unless the streak says so', () => {
  assert.equal(reviewDue({ ...lived, days: ['2026-12-10'] }, 1, NOW), false);
  assert.equal(reviewDue({ ...lived, days: ['2026-12-09', '2026-12-10'] }, 2, NOW), false);
  assert.equal(reviewDue({ ...lived, days: [] }, 3, NOW), true);
  assert.equal(reviewDue(lived, 0, NOW), true);
});

test('120 days between asks, 3 a year at most', () => {
  assert.equal(reviewDue({ ...lived, asks: [NOW - 119 * DAY] }, 5, NOW), false);
  assert.equal(reviewDue({ ...lived, asks: [NOW - 121 * DAY] }, 5, NOW), true);
  const three = [NOW - 364 * DAY, NOW - 243 * DAY, NOW - 122 * DAY];
  assert.equal(reviewDue({ ...lived, asks: three }, 5, NOW), false);
  assert.equal(reviewDue({ ...lived, asks: three.slice(1) }, 5, NOW), true);
});

test('never the same day as the widget promo', () => {
  assert.equal(reviewDue({ ...lived, otherAt: NOW - 2 * 60 * 60 * 1000 }, 5, NOW), false);
  assert.equal(reviewDue({ ...lived, otherAt: NOW - 25 * 60 * 60 * 1000 }, 5, NOW), true);
});

test('the wins, biggest first', () => {
  assert.equal(reviewMoment({ ...round, kind: 'unit_check', passedCheck: true, accuracy: 100 }), 'unit_check');
  assert.equal(reviewMoment({ ...round, streak: 7, previous: 6, accuracy: 100 }), 'streak_milestone');
  assert.equal(reviewMoment({ ...round, accuracy: 100 }), 'perfect_lesson');
});

test('not a win: an ordinary lesson, a streak already counted today, practice, a preview', () => {
  assert.equal(reviewMoment(round), null);
  assert.equal(reviewMoment({ ...round, streak: 7, previous: 7 }), null);
  assert.equal(reviewMoment({ ...round, kind: 'practice', accuracy: 100 }), null);
  assert.equal(reviewMoment({ ...round, preview: true, passedCheck: true }), null);
});

// --- the check-in ---

const lastWeek = { ...lived, asks: [], otherAt: 0, checkins: [], weekOne: false };
const plain = { failedCheckAttempts: 0, gapDays: 1, learningDays: 2 };

test('check-in moments: a second failed check, coming back, the first week', () => {
  assert.equal(checkInMoment({ ...plain, failedCheckAttempts: 2 }, lastWeek), 'check_retry');
  assert.equal(checkInMoment({ ...plain, failedCheckAttempts: 1 }, lastWeek), null);
  assert.equal(checkInMoment({ ...plain, gapDays: 4 }, lastWeek), 'comeback');
  assert.equal(checkInMoment({ ...plain, gapDays: 3 }, lastWeek), null);
  assert.equal(checkInMoment({ ...plain, learningDays: 4 }, lastWeek), 'week_one');
  assert.equal(checkInMoment({ ...plain, learningDays: 9 }, { weekOne: true }), null);
});

test('check-in only with the chat open, a day from any ask, a month apart', () => {
  assert.equal(checkInDue(lastWeek, true, NOW), true);
  assert.equal(checkInDue(lastWeek, false, NOW), false);
  assert.equal(checkInDue({ ...lastWeek, asks: [NOW - 3 * 60 * 60 * 1000] }, true, NOW), false);
  assert.equal(checkInDue({ ...lastWeek, otherAt: NOW - 3 * 60 * 60 * 1000 }, true, NOW), false);
  assert.equal(checkInDue({ ...lastWeek, checkins: [NOW - 29 * DAY] }, true, NOW), false);
  assert.equal(checkInDue({ ...lastWeek, checkins: [NOW - 31 * DAY] }, true, NOW), true);
});

test('the check-in holds the store sheet back a day, whatever she answered', () => {
  // maybeCheckIn writes otherAt = now when it shows; the store sheet waits.
  assert.equal(reviewDue({ ...lived, otherAt: NOW - 60 * 1000 }, 9, NOW), false);
  assert.equal(reviewDue({ ...lived, otherAt: NOW - 25 * 60 * 60 * 1000 }, 9, NOW), true);
});

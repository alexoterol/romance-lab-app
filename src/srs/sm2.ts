/**
 * SM-2 spaced repetition.
 *
 * Follows the original SuperMemo-2 formulation, with three deliberate
 * decisions written down because they are the parts implementations usually
 * get subtly wrong:
 *
 *  1. The ease factor is updated on *every* review, including failures. Some
 *     implementations skip the update on a lapse; the original does not.
 *  2. A failure resets `repetitions` to 0 and the interval to 1 day, but does
 *     NOT reset the ease factor — that is what makes a chronically hard item
 *     keep coming back sooner than an easy one.
 *  3. Scheduling is day-granular: `dueAt` is the start of the local day the
 *     item comes due, so an item reviewed at 23:50 with a 1-day interval is
 *     due the next morning, not at 23:50 the next night.
 */

import type { ReviewGrade, ReviewItem } from '../types/progress';

export const MIN_EASE_FACTOR = 1.3;
export const INITIAL_EASE_FACTOR = 2.5;
export const MS_PER_DAY = 24 * 60 * 60 * 1000;

/** Grades below this count as a failure and restart the interval. */
export const PASSING_GRADE = 3;

export interface ScheduleOptions {
  /** Epoch ms of the review. Injected so tests are deterministic. */
  now: number;
  /**
   * Minutes to offset day boundaries by, for learners who study past
   * midnight. 240 means "the day rolls over at 4am".
   */
  dayRolloverMinutes?: number;
}

/** Start of the local day containing `timestamp`, honouring the rollover. */
export function startOfStudyDay(timestamp: number, dayRolloverMinutes = 0): number {
  const shifted = new Date(timestamp - dayRolloverMinutes * 60 * 1000);
  const dayStart = new Date(
    shifted.getFullYear(),
    shifted.getMonth(),
    shifted.getDate(),
    0,
    0,
    0,
    0,
  );
  return dayStart.getTime() + dayRolloverMinutes * 60 * 1000;
}

/** Local date key `YYYY-MM-DD` for a timestamp. */
export function dayKey(timestamp: number, dayRolloverMinutes = 0): string {
  const shifted = new Date(timestamp - dayRolloverMinutes * 60 * 1000);
  const year = shifted.getFullYear();
  const month = String(shifted.getMonth() + 1).padStart(2, '0');
  const day = String(shifted.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * The SM-2 ease adjustment: EF' = EF + (0.1 - (5-q) * (0.08 + (5-q) * 0.02)).
 * Clamped at 1.3; there is no upper clamp in the original and we keep it that
 * way, since an item answered perfectly many times should be able to drift out
 * to very long intervals.
 */
export function nextEaseFactor(easeFactor: number, grade: ReviewGrade): number {
  const delta = 0.1 - (5 - grade) * (0.08 + (5 - grade) * 0.02);
  return Math.max(MIN_EASE_FACTOR, easeFactor + delta);
}

/**
 * The interval, in days, for the repetition *after* this one.
 * First success is 1 day, second is 6, and thereafter previous × ease.
 */
export function nextIntervalDays(
  repetitions: number,
  previousInterval: number,
  easeFactor: number,
): number {
  if (repetitions <= 1) return 1;
  if (repetitions === 2) return 6;
  return Math.max(1, Math.round(previousInterval * easeFactor));
}

/**
 * Apply one review to an item, returning a new item. Pure: no clock reads,
 * no mutation of the input.
 */
export function scheduleReview(
  item: ReviewItem,
  grade: ReviewGrade,
  { now, dayRolloverMinutes = 0 }: ScheduleOptions,
): ReviewItem {
  const passed = grade >= PASSING_GRADE;

  const easeFactor = nextEaseFactor(item.easeFactor, grade);
  const repetitions = passed ? item.repetitions + 1 : 0;

  // A lapse always comes back tomorrow, regardless of how easy the item was.
  const intervalDays = passed
    ? nextIntervalDays(repetitions, item.intervalDays, easeFactor)
    : 1;

  const dueAt = startOfStudyDay(now, dayRolloverMinutes) + intervalDays * MS_PER_DAY;

  return {
    ...item,
    easeFactor,
    repetitions,
    intervalDays,
    dueAt,
    lastReviewedAt: now,
    lapses: passed ? item.lapses : item.lapses + 1,
  };
}

/** A brand-new item, due immediately. */
export function createReviewItem(params: {
  id: string;
  topicId: string;
  lessonId: string;
  unitId: string;
  language: ReviewItem['language'];
  now: number;
}): ReviewItem {
  return {
    id: params.id,
    topicId: params.topicId,
    lessonId: params.lessonId,
    unitId: params.unitId,
    language: params.language,
    easeFactor: INITIAL_EASE_FACTOR,
    intervalDays: 0,
    repetitions: 0,
    dueAt: params.now,
    lastReviewedAt: null,
    lapses: 0,
  };
}

export function isDue(item: ReviewItem, now: number): boolean {
  return item.dueAt <= now;
}

/**
 * Due items, hardest first: overdue items lead, and among equally overdue
 * items the lower ease factor (the one the learner struggles with) comes
 * first. Ties break on id so the order is stable across renders.
 */
export function selectDueItems(
  items: ReviewItem[],
  now: number,
  limit = Number.POSITIVE_INFINITY,
): ReviewItem[] {
  return items
    .filter((item) => isDue(item, now))
    .sort((a, b) => {
      if (a.dueAt !== b.dueAt) return a.dueAt - b.dueAt;
      if (a.easeFactor !== b.easeFactor) return a.easeFactor - b.easeFactor;
      return a.id.localeCompare(b.id);
    })
    .slice(0, limit);
}

/**
 * Translate an exercise attempt into an SM-2 grade.
 *
 * SM-2 assumes a self-reported 0-5 recall rating, which an exercise app does
 * not have. We derive one from what we can observe:
 *
 *   5  correct, confidently fast
 *   4  correct
 *   3  correct but hesitant, or right words with wrong accents
 *   2  incorrect (a lapse, but a near miss)
 *   1  incorrect after a hint
 *
 * Grade 0 is never produced: it is reserved for "total blackout", which we
 * cannot distinguish from a mis-tap.
 */
export function gradeFromAttempt(attempt: {
  correct: boolean;
  elapsedMs: number;
  usedHint?: boolean;
  accentSlip?: boolean;
}): ReviewGrade {
  const { correct, elapsedMs, usedHint = false, accentSlip = false } = attempt;

  if (!correct) return usedHint ? 1 : 2;
  if (accentSlip || usedHint) return 3;
  if (elapsedMs <= FAST_ANSWER_MS) return 5;
  if (elapsedMs >= SLOW_ANSWER_MS) return 3;
  return 4;
}

/** Under this, an answer counts as confident recall. */
export const FAST_ANSWER_MS = 4_000;
/** Over this, the learner was reasoning it out rather than recalling. */
export const SLOW_ANSWER_MS = 12_000;

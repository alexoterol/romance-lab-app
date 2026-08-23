/**
 * Streak tracking with a light forgiveness mechanic.
 *
 * The design goal is that one missed day never wipes weeks of work: freezes
 * are earned automatically as the streak grows and are spent automatically
 * when a gap appears. The learner is told a freeze was used — silently
 * papering over the gap would make the number meaningless.
 */

import type { StreakState } from '../types/progress';
import { MS_PER_DAY } from '../srs/sm2';

/** Earn one freeze for every this many consecutive days. */
export const FREEZE_EARNED_EVERY_DAYS = 7;
/** Never bank more than this — forgiveness, not immunity. */
export const MAX_FREEZES = 3;
/** A gap longer than this can't be bridged even with freezes in the bank. */
export const MAX_FORGIVEN_DAYS = 2;

export const INITIAL_STREAK: StreakState = {
  current: 0,
  longest: 0,
  lastStudyDay: null,
  freezesAvailable: 0,
  frozenDays: [],
};

/** Parse a `YYYY-MM-DD` key into a local-midnight timestamp. */
export function dayKeyToTimestamp(key: string): number {
  const [year, month, day] = key.split('-').map(Number);
  return new Date(year ?? 1970, (month ?? 1) - 1, day ?? 1).getTime();
}

/** Whole days from `fromKey` to `toKey`; negative if `toKey` is earlier. */
export function daysBetween(fromKey: string, toKey: string): number {
  return Math.round((dayKeyToTimestamp(toKey) - dayKeyToTimestamp(fromKey)) / MS_PER_DAY);
}

/** The date keys strictly between two keys. */
export function daysInGap(fromKey: string, toKey: string): string[] {
  const gap = daysBetween(fromKey, toKey);
  const keys: string[] = [];
  for (let offset = 1; offset < gap; offset++) {
    const date = new Date(dayKeyToTimestamp(fromKey) + offset * MS_PER_DAY);
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    keys.push(`${year}-${month}-${day}`);
  }
  return keys;
}

export interface StreakUpdate {
  streak: StreakState;
  /** True the first time a given day counts toward the streak. */
  extended: boolean;
  /** Days bridged by spending a freeze, for the "streak saved" message. */
  freezesSpent: string[];
  /** True when the gap was too long and the count restarted. */
  reset: boolean;
  /** True when this update earned a new freeze. */
  freezeEarned: boolean;
}

/**
 * Record that the learner met their daily goal on `today`.
 *
 * Calling this twice for the same day is a no-op, so it's safe to call after
 * every completed session.
 */
export function applyStudyDay(streak: StreakState, today: string): StreakUpdate {
  const unchanged: StreakUpdate = {
    streak,
    extended: false,
    freezesSpent: [],
    reset: false,
    freezeEarned: false,
  };

  if (streak.lastStudyDay === today) return unchanged;

  // First ever study day.
  if (!streak.lastStudyDay) {
    const next: StreakState = { ...streak, current: 1, longest: Math.max(streak.longest, 1), lastStudyDay: today };
    return { streak: next, extended: true, freezesSpent: [], reset: false, freezeEarned: false };
  }

  const gap = daysBetween(streak.lastStudyDay, today);

  // Clock moved backwards (timezone change, manual clock edit). Don't punish.
  if (gap <= 0) return unchanged;

  let current = streak.current;
  let freezesAvailable = streak.freezesAvailable;
  let frozenDays = streak.frozenDays;
  let freezesSpent: string[] = [];
  let reset = false;

  if (gap === 1) {
    current += 1;
  } else {
    const missed = daysInGap(streak.lastStudyDay, today);
    const canForgive = missed.length <= MAX_FORGIVEN_DAYS && freezesAvailable >= missed.length;

    if (canForgive) {
      freezesAvailable -= missed.length;
      freezesSpent = missed;
      frozenDays = [...frozenDays, ...missed];
      current += 1;
    } else {
      current = 1;
      reset = true;
    }
  }

  // Earning happens after the increment, so day 7 pays out on day 7.
  let freezeEarned = false;
  if (!reset && current % FREEZE_EARNED_EVERY_DAYS === 0 && freezesAvailable < MAX_FREEZES) {
    freezesAvailable += 1;
    freezeEarned = true;
  }

  const next: StreakState = {
    current,
    longest: Math.max(streak.longest, current),
    lastStudyDay: today,
    freezesAvailable,
    frozenDays,
  };

  return { streak: next, extended: true, freezesSpent, reset, freezeEarned };
}

/**
 * The streak as it should be *displayed* — a stored streak goes stale once
 * the learner misses days without opening the app.
 */
export function currentStreakValue(streak: StreakState, today: string): number {
  if (!streak.lastStudyDay) return 0;
  const gap = daysBetween(streak.lastStudyDay, today);
  if (gap <= 0) return streak.current;
  if (gap === 1) return streak.current; // still alive: today just isn't done yet
  const missed = daysInGap(streak.lastStudyDay, today);
  const salvageable = missed.length <= MAX_FORGIVEN_DAYS && streak.freezesAvailable >= missed.length;
  return salvageable ? streak.current : 0;
}

/** True when today hasn't been counted yet but the streak is still alive. */
export function isStreakAtRisk(streak: StreakState, today: string): boolean {
  if (!streak.lastStudyDay) return false;
  return daysBetween(streak.lastStudyDay, today) === 1;
}

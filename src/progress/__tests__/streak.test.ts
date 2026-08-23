import {
  FREEZE_EARNED_EVERY_DAYS,
  INITIAL_STREAK,
  MAX_FORGIVEN_DAYS,
  MAX_FREEZES,
  applyStudyDay,
  currentStreakValue,
  daysBetween,
  daysInGap,
  isStreakAtRisk,
} from '../streak';
import type { StreakState } from '../../types/progress';

function streak(overrides: Partial<StreakState> = {}): StreakState {
  return { ...INITIAL_STREAK, ...overrides };
}

describe('daysBetween', () => {
  it('counts whole days forward', () => {
    expect(daysBetween('2026-03-10', '2026-03-13')).toBe(3);
  });

  it('returns 0 for the same day', () => {
    expect(daysBetween('2026-03-10', '2026-03-10')).toBe(0);
  });

  it('goes negative when the clock moves backwards', () => {
    expect(daysBetween('2026-03-13', '2026-03-10')).toBe(-3);
  });

  it('handles month and year boundaries', () => {
    expect(daysBetween('2026-02-28', '2026-03-01')).toBe(1); // 2026 is not a leap year
    expect(daysBetween('2025-12-31', '2026-01-01')).toBe(1);
  });

  it('is unaffected by a daylight-saving transition', () => {
    // US DST begins 2026-03-08; a naive ms/86400000 would give 30.958 here.
    expect(daysBetween('2026-03-01', '2026-03-31')).toBe(30);
  });
});

describe('daysInGap', () => {
  it('lists the days strictly between two dates', () => {
    expect(daysInGap('2026-03-10', '2026-03-13')).toEqual(['2026-03-11', '2026-03-12']);
  });

  it('is empty for consecutive days', () => {
    expect(daysInGap('2026-03-10', '2026-03-11')).toEqual([]);
  });
});

describe('applyStudyDay', () => {
  it('starts a streak at 1 on the first ever day', () => {
    const result = applyStudyDay(streak(), '2026-03-10');
    expect(result.streak.current).toBe(1);
    expect(result.streak.longest).toBe(1);
    expect(result.extended).toBe(true);
  });

  it('is a no-op when the same day is recorded twice', () => {
    const existing = streak({ current: 4, longest: 4, lastStudyDay: '2026-03-10' });
    const result = applyStudyDay(existing, '2026-03-10');

    expect(result.extended).toBe(false);
    expect(result.streak).toBe(existing);
  });

  it('extends the streak on a consecutive day', () => {
    const result = applyStudyDay(
      streak({ current: 4, longest: 6, lastStudyDay: '2026-03-10' }),
      '2026-03-11',
    );

    expect(result.streak.current).toBe(5);
    expect(result.streak.longest).toBe(6);
    expect(result.freezesSpent).toEqual([]);
  });

  it('raises the longest streak when the current one passes it', () => {
    const result = applyStudyDay(
      streak({ current: 6, longest: 6, lastStudyDay: '2026-03-10' }),
      '2026-03-11',
    );
    expect(result.streak.longest).toBe(7);
  });

  it('resets to 1 after a missed day with no freezes banked', () => {
    const result = applyStudyDay(
      streak({ current: 9, longest: 9, lastStudyDay: '2026-03-10', freezesAvailable: 0 }),
      '2026-03-12',
    );

    expect(result.streak.current).toBe(1);
    expect(result.reset).toBe(true);
    // The record still stands.
    expect(result.streak.longest).toBe(9);
  });

  it('spends a freeze to bridge a single missed day', () => {
    const result = applyStudyDay(
      streak({ current: 9, longest: 9, lastStudyDay: '2026-03-10', freezesAvailable: 1 }),
      '2026-03-12',
    );

    expect(result.streak.current).toBe(10);
    expect(result.reset).toBe(false);
    expect(result.freezesSpent).toEqual(['2026-03-11']);
    expect(result.streak.freezesAvailable).toBe(0);
    expect(result.streak.frozenDays).toEqual(['2026-03-11']);
  });

  it('spends two freezes to bridge two missed days', () => {
    const result = applyStudyDay(
      streak({ current: 5, lastStudyDay: '2026-03-10', freezesAvailable: 2 }),
      '2026-03-13',
    );

    expect(result.streak.current).toBe(6);
    expect(result.freezesSpent).toEqual(['2026-03-11', '2026-03-12']);
    expect(result.streak.freezesAvailable).toBe(0);
  });

  it('will not bridge a gap longer than the forgiveness cap, however many freezes are banked', () => {
    const result = applyStudyDay(
      streak({ current: 20, lastStudyDay: '2026-03-10', freezesAvailable: MAX_FREEZES }),
      // MAX_FORGIVEN_DAYS + 1 missed days
      `2026-03-${String(10 + MAX_FORGIVEN_DAYS + 2).padStart(2, '0')}`,
    );

    expect(result.reset).toBe(true);
    expect(result.streak.current).toBe(1);
    // Freezes aren't wasted on a gap they can't cover.
    expect(result.streak.freezesAvailable).toBe(MAX_FREEZES);
  });

  it('will not bridge a gap it has too few freezes for', () => {
    const result = applyStudyDay(
      streak({ current: 8, lastStudyDay: '2026-03-10', freezesAvailable: 1 }),
      '2026-03-13', // two days missed, only one freeze
    );

    expect(result.reset).toBe(true);
    expect(result.streak.freezesAvailable).toBe(1);
  });

  it('earns a freeze every seven days', () => {
    const result = applyStudyDay(
      streak({ current: FREEZE_EARNED_EVERY_DAYS - 1, lastStudyDay: '2026-03-10' }),
      '2026-03-11',
    );

    expect(result.streak.current).toBe(FREEZE_EARNED_EVERY_DAYS);
    expect(result.freezeEarned).toBe(true);
    expect(result.streak.freezesAvailable).toBe(1);
  });

  it('stops banking freezes at the cap', () => {
    const result = applyStudyDay(
      streak({
        current: FREEZE_EARNED_EVERY_DAYS - 1,
        lastStudyDay: '2026-03-10',
        freezesAvailable: MAX_FREEZES,
      }),
      '2026-03-11',
    );

    expect(result.freezeEarned).toBe(false);
    expect(result.streak.freezesAvailable).toBe(MAX_FREEZES);
  });

  it('ignores a backwards clock instead of resetting the streak', () => {
    const existing = streak({ current: 5, lastStudyDay: '2026-03-10' });
    const result = applyStudyDay(existing, '2026-03-08');

    expect(result.extended).toBe(false);
    expect(result.streak.current).toBe(5);
  });
});

describe('currentStreakValue', () => {
  it('shows the stored value on the day it was earned', () => {
    expect(currentStreakValue(streak({ current: 5, lastStudyDay: '2026-03-10' }), '2026-03-10')).toBe(5);
  });

  it('keeps the streak alive on the following day, before study', () => {
    expect(currentStreakValue(streak({ current: 5, lastStudyDay: '2026-03-10' }), '2026-03-11')).toBe(5);
  });

  it('shows 0 once the streak has genuinely lapsed', () => {
    expect(currentStreakValue(streak({ current: 5, lastStudyDay: '2026-03-10' }), '2026-03-13')).toBe(0);
  });

  it('still shows the streak if a banked freeze could save it', () => {
    const value = currentStreakValue(
      streak({ current: 5, lastStudyDay: '2026-03-10', freezesAvailable: 1 }),
      '2026-03-12',
    );
    expect(value).toBe(5);
  });

  it('shows 0 for a learner who has never studied', () => {
    expect(currentStreakValue(streak(), '2026-03-10')).toBe(0);
  });
});

describe('isStreakAtRisk', () => {
  it('flags the day after the last study day', () => {
    expect(isStreakAtRisk(streak({ current: 3, lastStudyDay: '2026-03-10' }), '2026-03-11')).toBe(true);
  });

  it('does not flag the day itself', () => {
    expect(isStreakAtRisk(streak({ current: 3, lastStudyDay: '2026-03-10' }), '2026-03-10')).toBe(false);
  });

  it('does not flag an already-broken streak', () => {
    expect(isStreakAtRisk(streak({ current: 3, lastStudyDay: '2026-03-10' }), '2026-03-14')).toBe(false);
  });
});

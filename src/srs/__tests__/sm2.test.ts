import {
  INITIAL_EASE_FACTOR,
  MIN_EASE_FACTOR,
  MS_PER_DAY,
  createReviewItem,
  dayKey,
  gradeFromAttempt,
  isDue,
  nextEaseFactor,
  nextIntervalDays,
  scheduleReview,
  selectDueItems,
  startOfStudyDay,
} from '../sm2';
import type { ReviewItem } from '../../types/progress';

/** Fixed clock: 2026-03-10T14:30 local. */
const NOW = new Date(2026, 2, 10, 14, 30, 0, 0).getTime();

function makeItem(overrides: Partial<ReviewItem> = {}): ReviewItem {
  return {
    ...createReviewItem({
      id: 'topic_x:0:es',
      topicId: 'topic_x',
      lessonId: 'ch1-l1',
      unitId: 'ch1',
      language: 'es',
      now: NOW,
    }),
    ...overrides,
  };
}

describe('nextEaseFactor', () => {
  it('leaves ease almost unchanged on a grade of 4', () => {
    // delta = 0.1 - 1 * (0.08 + 1 * 0.02) = 0
    expect(nextEaseFactor(2.5, 4)).toBeCloseTo(2.5, 10);
  });

  it('raises ease on a perfect recall', () => {
    expect(nextEaseFactor(2.5, 5)).toBeCloseTo(2.6, 10);
  });

  it('lowers ease on a hesitant pass', () => {
    // delta = 0.1 - 2 * (0.08 + 2 * 0.02) = -0.14
    expect(nextEaseFactor(2.5, 3)).toBeCloseTo(2.36, 10);
  });

  it('lowers ease sharply on a failure', () => {
    // delta = 0.1 - 3 * (0.08 + 3 * 0.02) = -0.32
    expect(nextEaseFactor(2.5, 2)).toBeCloseTo(2.18, 10);
  });

  it('never falls below the 1.3 floor', () => {
    let ease = INITIAL_EASE_FACTOR;
    for (let i = 0; i < 20; i++) ease = nextEaseFactor(ease, 0);
    expect(ease).toBe(MIN_EASE_FACTOR);
  });
});

describe('nextIntervalDays', () => {
  it('uses the fixed 1 and 6 day steps for the first two repetitions', () => {
    expect(nextIntervalDays(1, 0, 2.5)).toBe(1);
    expect(nextIntervalDays(2, 1, 2.5)).toBe(6);
  });

  it('multiplies by ease from the third repetition on', () => {
    expect(nextIntervalDays(3, 6, 2.5)).toBe(15);
    expect(nextIntervalDays(4, 15, 2.5)).toBe(38); // 37.5 rounds to 38
  });

  it('never returns less than a day', () => {
    expect(nextIntervalDays(5, 1, 1.3)).toBeGreaterThanOrEqual(1);
  });
});

describe('scheduleReview', () => {
  it('schedules a first success one day out, at the start of that day', () => {
    const result = scheduleReview(makeItem(), 5, { now: NOW });

    expect(result.repetitions).toBe(1);
    expect(result.intervalDays).toBe(1);
    // Due at the start of the next day, not 24h from 14:30.
    expect(result.dueAt).toBe(startOfStudyDay(NOW) + MS_PER_DAY);
    expect(new Date(result.dueAt).getHours()).toBe(0);
  });

  it('walks 1 -> 6 -> ease-multiplied on consecutive successes', () => {
    let item = makeItem();
    item = scheduleReview(item, 4, { now: NOW });
    expect(item.intervalDays).toBe(1);

    item = scheduleReview(item, 4, { now: NOW + MS_PER_DAY });
    expect(item.intervalDays).toBe(6);

    item = scheduleReview(item, 4, { now: NOW + 7 * MS_PER_DAY });
    // ease stays 2.5 at grade 4, so 6 * 2.5 = 15
    expect(item.intervalDays).toBe(15);
    expect(item.repetitions).toBe(3);
  });

  it('resets repetitions and interval on a lapse, but keeps the ease factor', () => {
    let item = makeItem();
    item = scheduleReview(item, 5, { now: NOW });
    item = scheduleReview(item, 5, { now: NOW + MS_PER_DAY });
    const easeBeforeLapse = item.easeFactor;
    expect(item.intervalDays).toBe(6);

    const lapsed = scheduleReview(item, 1, { now: NOW + 7 * MS_PER_DAY });

    expect(lapsed.repetitions).toBe(0);
    expect(lapsed.intervalDays).toBe(1);
    expect(lapsed.lapses).toBe(1);
    // Ease is still updated (downward), not frozen and not reset to default.
    expect(lapsed.easeFactor).toBeLessThan(easeBeforeLapse);
    expect(lapsed.easeFactor).not.toBe(INITIAL_EASE_FACTOR);
  });

  it('counts a grade of exactly 3 as a pass', () => {
    const result = scheduleReview(makeItem(), 3, { now: NOW });
    expect(result.repetitions).toBe(1);
    expect(result.lapses).toBe(0);
  });

  it('counts a grade of 2 as a failure', () => {
    const result = scheduleReview(makeItem(), 2, { now: NOW });
    expect(result.repetitions).toBe(0);
    expect(result.lapses).toBe(1);
  });

  it('does not mutate the item it is given', () => {
    const item = makeItem();
    const snapshot = { ...item };
    scheduleReview(item, 5, { now: NOW });
    expect(item).toEqual(snapshot);
  });

  it('a hard item ends up due sooner than an easy one after equal repetitions', () => {
    let hard = makeItem({ id: 'hard' });
    let easy = makeItem({ id: 'easy' });

    for (let repetition = 0; repetition < 4; repetition++) {
      const clock = NOW + repetition * 30 * MS_PER_DAY;
      hard = scheduleReview(hard, 3, { now: clock });
      easy = scheduleReview(easy, 5, { now: clock });
    }

    expect(hard.intervalDays).toBeLessThan(easy.intervalDays);
    expect(hard.easeFactor).toBeLessThan(easy.easeFactor);
  });
});

describe('startOfStudyDay and dayKey', () => {
  it('rolls the day over at midnight by default', () => {
    const justBeforeMidnight = new Date(2026, 2, 10, 23, 59).getTime();
    const justAfterMidnight = new Date(2026, 2, 11, 0, 1).getTime();
    expect(dayKey(justBeforeMidnight)).toBe('2026-03-10');
    expect(dayKey(justAfterMidnight)).toBe('2026-03-11');
  });

  it('honours a 4am rollover so late-night study counts as the previous day', () => {
    const rollover = 4 * 60;
    const oneAm = new Date(2026, 2, 11, 1, 0).getTime();
    const nineAm = new Date(2026, 2, 11, 9, 0).getTime();

    expect(dayKey(oneAm, rollover)).toBe('2026-03-10');
    expect(dayKey(nineAm, rollover)).toBe('2026-03-11');
  });

  it('pads single-digit months and days', () => {
    expect(dayKey(new Date(2026, 0, 5, 12, 0).getTime())).toBe('2026-01-05');
  });
});

describe('selectDueItems', () => {
  it('returns only due items, most overdue first', () => {
    const items: ReviewItem[] = [
      makeItem({ id: 'future', dueAt: NOW + MS_PER_DAY }),
      makeItem({ id: 'overdue', dueAt: NOW - 5 * MS_PER_DAY }),
      makeItem({ id: 'justDue', dueAt: NOW }),
    ];

    const due = selectDueItems(items, NOW);

    expect(due.map((item) => item.id)).toEqual(['overdue', 'justDue']);
  });

  it('puts the harder item first when two are equally overdue', () => {
    const items: ReviewItem[] = [
      makeItem({ id: 'easy', dueAt: NOW, easeFactor: 2.8 }),
      makeItem({ id: 'hard', dueAt: NOW, easeFactor: 1.4 }),
    ];

    expect(selectDueItems(items, NOW).map((item) => item.id)).toEqual(['hard', 'easy']);
  });

  it('respects the limit', () => {
    const items = Array.from({ length: 10 }, (_, i) =>
      makeItem({ id: `item-${i}`, dueAt: NOW - i * 1000 }),
    );
    expect(selectDueItems(items, NOW, 3)).toHaveLength(3);
  });

  it('treats an item due exactly now as due', () => {
    expect(isDue(makeItem({ dueAt: NOW }), NOW)).toBe(true);
    expect(isDue(makeItem({ dueAt: NOW + 1 }), NOW)).toBe(false);
  });
});

describe('gradeFromAttempt', () => {
  it('gives a fast correct answer top marks', () => {
    expect(gradeFromAttempt({ correct: true, elapsedMs: 2_000 })).toBe(5);
  });

  it('gives a normal correct answer a 4', () => {
    expect(gradeFromAttempt({ correct: true, elapsedMs: 8_000 })).toBe(4);
  });

  it('drops a slow correct answer to a 3', () => {
    expect(gradeFromAttempt({ correct: true, elapsedMs: 20_000 })).toBe(3);
  });

  it('treats an accent slip as a pass, but a weak one', () => {
    expect(gradeFromAttempt({ correct: true, elapsedMs: 1_000, accentSlip: true })).toBe(3);
  });

  it('grades a miss as 2, or 1 if a hint was used', () => {
    expect(gradeFromAttempt({ correct: false, elapsedMs: 5_000 })).toBe(2);
    expect(gradeFromAttempt({ correct: false, elapsedMs: 5_000, usedHint: true })).toBe(1);
  });

  it('never returns a grade that would be an unrecoverable 0', () => {
    const grades = [
      gradeFromAttempt({ correct: false, elapsedMs: 0 }),
      gradeFromAttempt({ correct: false, elapsedMs: 999_999, usedHint: true }),
    ];
    expect(Math.min(...grades)).toBeGreaterThan(0);
  });
});

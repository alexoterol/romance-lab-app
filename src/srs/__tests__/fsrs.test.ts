import {
  DEFAULT_DESIRED_RETENTION,
  DEFAULT_PARAMETERS,
  MAX_DIFFICULTY,
  MAX_INTERVAL_DAYS,
  MIN_DIFFICULTY,
  Rating,
  createReviewItem,
  decayOf,
  factorOf,
  initialDifficulty,
  initialStability,
  intervalFromStability,
  isDue,
  nextDifficulty,
  nextForgetStability,
  nextRecallStability,
  ratingFromAttempt,
  retrievability,
  scheduleReview,
  selectDueItems,
  shortTermStability,
} from '../fsrs';
import { MS_PER_DAY, startOfStudyDay } from '../time';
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

/** An item that has been reviewed once and has real memory state. */
function reviewedItem(overrides: Partial<ReviewItem> = {}): ReviewItem {
  return makeItem({
    stability: 10,
    difficulty: 5,
    intervalDays: 10,
    repetitions: 1,
    lastReviewedAt: NOW - 10 * MS_PER_DAY,
    ...overrides,
  });
}

describe('forgetting curve', () => {
  it('is calibrated so recall is exactly 90% after one stability period', () => {
    // This is the definition of stability, and the property FACTOR exists to
    // guarantee. If it drifts, every interval in the app is wrong.
    expect(retrievability(10, 10)).toBeCloseTo(0.9, 6);
    expect(retrievability(1, 1)).toBeCloseTo(0.9, 6);
    expect(retrievability(365, 365)).toBeCloseTo(0.9, 6);
  });

  it('is 100% at the moment of review and decays monotonically', () => {
    expect(retrievability(0, 10)).toBeCloseTo(1, 6);

    let previous = 1;
    for (const days of [1, 5, 10, 30, 100, 1000]) {
      const r = retrievability(days, 10);
      expect(r).toBeLessThan(previous);
      expect(r).toBeGreaterThan(0);
      previous = r;
    }
  });

  it('decays more slowly for a more stable memory', () => {
    expect(retrievability(30, 100)).toBeGreaterThan(retrievability(30, 10));
  });

  it('derives DECAY and FACTOR from the parameter vector', () => {
    expect(decayOf(DEFAULT_PARAMETERS)).toBeCloseTo(-0.1542, 6);
    // factor = 0.9^(1/decay) - 1
    expect(factorOf(DEFAULT_PARAMETERS)).toBeCloseTo(Math.pow(0.9, 1 / -0.1542) - 1, 6);
  });
});

describe('intervalFromStability', () => {
  it('returns roughly the stability at the default 90% retention', () => {
    // By construction I(0.9, S) === S, subject to rounding.
    expect(intervalFromStability(30)).toBe(30);
    expect(intervalFromStability(7)).toBe(7);
  });

  it('schedules sooner when the learner wants higher retention', () => {
    const at90 = intervalFromStability(30, {
      parameters: DEFAULT_PARAMETERS,
      desiredRetention: 0.9,
      maximumIntervalDays: MAX_INTERVAL_DAYS,
      dayRolloverMinutes: 0,
    });
    const at97 = intervalFromStability(30, {
      parameters: DEFAULT_PARAMETERS,
      desiredRetention: 0.97,
      maximumIntervalDays: MAX_INTERVAL_DAYS,
      dayRolloverMinutes: 0,
    });
    const at80 = intervalFromStability(30, {
      parameters: DEFAULT_PARAMETERS,
      desiredRetention: 0.8,
      maximumIntervalDays: MAX_INTERVAL_DAYS,
      dayRolloverMinutes: 0,
    });

    expect(at97).toBeLessThan(at90);
    expect(at80).toBeGreaterThan(at90);
  });

  it('never returns less than a day, or more than the ceiling', () => {
    expect(intervalFromStability(0.01)).toBe(1);
    expect(intervalFromStability(100000)).toBe(MAX_INTERVAL_DAYS);
  });
});

describe('initial state', () => {
  it('gives a harder first answer a shorter initial stability', () => {
    expect(initialStability(Rating.Again)).toBeLessThan(initialStability(Rating.Hard));
    expect(initialStability(Rating.Hard)).toBeLessThan(initialStability(Rating.Good));
    expect(initialStability(Rating.Good)).toBeLessThan(initialStability(Rating.Easy));
  });

  it('gives a harder first answer a higher initial difficulty', () => {
    expect(initialDifficulty(Rating.Again)).toBeGreaterThan(initialDifficulty(Rating.Good));
    expect(initialDifficulty(Rating.Good)).toBeGreaterThan(initialDifficulty(Rating.Easy));
  });

  it('keeps difficulty inside 1..10 for every rating', () => {
    for (const rating of [Rating.Again, Rating.Hard, Rating.Good, Rating.Easy] as const) {
      const d = initialDifficulty(rating);
      expect(d).toBeGreaterThanOrEqual(MIN_DIFFICULTY);
      expect(d).toBeLessThanOrEqual(MAX_DIFFICULTY);
    }
  });
});

describe('difficulty update', () => {
  it('rises on a lapse and falls on an easy answer', () => {
    expect(nextDifficulty(5, Rating.Again)).toBeGreaterThan(5);
    expect(nextDifficulty(5, Rating.Easy)).toBeLessThan(5);
  });

  it('barely moves on a Good answer', () => {
    expect(nextDifficulty(5, Rating.Good)).toBeCloseTo(5, 1);
  });

  it('stays within 1..10 under sustained pressure in either direction', () => {
    let hard = 5;
    let easy = 5;
    for (let i = 0; i < 50; i++) {
      hard = nextDifficulty(hard, Rating.Again);
      easy = nextDifficulty(easy, Rating.Easy);
    }
    expect(hard).toBeLessThanOrEqual(MAX_DIFFICULTY);
    expect(easy).toBeGreaterThanOrEqual(MIN_DIFFICULTY);
  });

  it('damps changes as difficulty approaches the ceiling', () => {
    // This is what keeps FSRS out of SM-2's "ease hell": the same bad answer
    // moves an already-hard item much less than a middling one.
    const fromMiddle = nextDifficulty(5, Rating.Again) - 5;
    const fromHigh = nextDifficulty(9, Rating.Again) - 9;
    expect(fromHigh).toBeLessThan(fromMiddle);
  });
});

describe('stability update', () => {
  it('grows stability on a successful recall', () => {
    expect(nextRecallStability(5, 10, 0.9, Rating.Good)).toBeGreaterThan(10);
  });

  it('rewards Easy more than Good, and Good more than Hard', () => {
    const hard = nextRecallStability(5, 10, 0.9, Rating.Hard);
    const good = nextRecallStability(5, 10, 0.9, Rating.Good);
    const easy = nextRecallStability(5, 10, 0.9, Rating.Easy);
    expect(hard).toBeLessThan(good);
    expect(good).toBeLessThan(easy);
  });

  it('grows stability more when the item was nearly forgotten', () => {
    // Recalling something you almost lost is worth more than an easy hit —
    // the spacing effect, expressed in the model.
    const barelyRemembered = nextRecallStability(5, 10, 0.6, Rating.Good);
    const easilyRemembered = nextRecallStability(5, 10, 0.99, Rating.Good);
    expect(barelyRemembered).toBeGreaterThan(easilyRemembered);
  });

  it('grows stability less for a more difficult item', () => {
    expect(nextRecallStability(9, 10, 0.9, Rating.Good)).toBeLessThan(
      nextRecallStability(2, 10, 0.9, Rating.Good),
    );
  });

  it('never increases stability after a lapse', () => {
    for (const stability of [1, 5, 10, 50, 200]) {
      expect(nextForgetStability(5, stability, 0.5)).toBeLessThanOrEqual(stability);
    }
  });

  it('keeps same-day repeats from inflating stability', () => {
    const after = shortTermStability(10, Rating.Good);
    expect(after).toBeGreaterThanOrEqual(10);
    // A same-day repeat is worth far less than a spaced one.
    expect(after).toBeLessThan(nextRecallStability(5, 10, 0.9, Rating.Good));
  });
});

describe('scheduleReview', () => {
  it('initialises memory state on the first review', () => {
    const result = scheduleReview(makeItem(), Rating.Good, { now: NOW });

    expect(result.stability).toBeCloseTo(initialStability(Rating.Good), 6);
    expect(result.difficulty).toBeCloseTo(initialDifficulty(Rating.Good), 6);
    expect(result.repetitions).toBe(1);
    expect(result.lastReviewedAt).toBe(NOW);
  });

  it('snaps the due date to the start of a local day', () => {
    const result = scheduleReview(makeItem(), Rating.Easy, { now: NOW });
    expect(result.dueAt).toBe(startOfStudyDay(NOW) + result.intervalDays * MS_PER_DAY);
    expect(new Date(result.dueAt).getHours()).toBe(0);
  });

  it('does not mutate the item it is given', () => {
    const item = reviewedItem();
    const snapshot = JSON.parse(JSON.stringify(item));
    scheduleReview(item, Rating.Good, { now: NOW });
    expect(item).toEqual(snapshot);
  });

  it('lengthens the interval across successful reviews', () => {
    let item = makeItem();
    let clock = NOW;
    const intervals: number[] = [];

    for (let i = 0; i < 5; i++) {
      item = scheduleReview(item, Rating.Good, { now: clock });
      intervals.push(item.intervalDays);
      clock = item.dueAt;
    }

    for (let i = 1; i < intervals.length; i++) {
      expect(intervals[i]!).toBeGreaterThan(intervals[i - 1]!);
    }
  });

  it('collapses the interval and counts a lapse on Again', () => {
    const item = reviewedItem({ stability: 60, intervalDays: 60, repetitions: 4 });
    const lapsed = scheduleReview(item, Rating.Again, { now: NOW });

    expect(lapsed.intervalDays).toBeLessThan(item.intervalDays);
    expect(lapsed.repetitions).toBe(0);
    expect(lapsed.lapses).toBe(1);
    expect(lapsed.stability!).toBeLessThan(item.stability!);
  });

  it('raises difficulty on a lapse rather than resetting it', () => {
    const item = reviewedItem({ difficulty: 5 });
    const lapsed = scheduleReview(item, Rating.Again, { now: NOW });

    expect(lapsed.difficulty!).toBeGreaterThan(5);
    expect(lapsed.difficulty!).toBeLessThanOrEqual(MAX_DIFFICULTY);
  });

  it('schedules a hard item sooner than an easy one after equal review counts', () => {
    let hard = makeItem({ id: 'hard' });
    let easy = makeItem({ id: 'easy' });
    let clock = NOW;

    for (let i = 0; i < 4; i++) {
      hard = scheduleReview(hard, Rating.Hard, { now: clock });
      easy = scheduleReview(easy, Rating.Easy, { now: clock });
      clock += 30 * MS_PER_DAY;
    }

    expect(hard.intervalDays).toBeLessThan(easy.intervalDays);
    expect(hard.difficulty!).toBeGreaterThan(easy.difficulty!);
  });

  it('honours a higher desired retention with shorter intervals', () => {
    const relaxed = scheduleReview(reviewedItem(), Rating.Good, { now: NOW, desiredRetention: 0.8 });
    const strict = scheduleReview(reviewedItem(), Rating.Good, { now: NOW, desiredRetention: 0.97 });

    expect(strict.intervalDays).toBeLessThan(relaxed.intervalDays);
    // Retention is a scheduling preference, not a memory change.
    expect(strict.stability).toBeCloseTo(relaxed.stability!, 6);
  });

  it('treats a same-day repeat with the short-term path', () => {
    const item = reviewedItem({ lastReviewedAt: NOW - 60 * 60 * 1000 });
    const result = scheduleReview(item, Rating.Good, { now: NOW });

    // Much smaller gain than a properly spaced review would give.
    expect(result.stability!).toBeGreaterThanOrEqual(item.stability!);
    expect(result.stability!).toBeLessThan(item.stability! * 1.5);
  });

  it('keeps stability positive even after repeated failures', () => {
    let item = makeItem();
    let clock = NOW;
    for (let i = 0; i < 20; i++) {
      item = scheduleReview(item, Rating.Again, { now: clock });
      clock += MS_PER_DAY;
    }
    expect(item.stability!).toBeGreaterThan(0);
    expect(Number.isFinite(item.stability!)).toBe(true);
    expect(item.intervalDays).toBeGreaterThanOrEqual(1);
  });
});

describe('selectDueItems', () => {
  it('returns only due items', () => {
    const items = [
      makeItem({ id: 'future', dueAt: NOW + MS_PER_DAY }),
      makeItem({ id: 'due', dueAt: NOW - MS_PER_DAY }),
      makeItem({ id: 'exactly-now', dueAt: NOW }),
    ];

    expect(selectDueItems(items, NOW).map((i) => i.id).sort()).toEqual(['due', 'exactly-now']);
  });

  it('puts never-reviewed items first', () => {
    const items = [
      reviewedItem({ id: 'seen', dueAt: NOW - 5 * MS_PER_DAY }),
      makeItem({ id: 'fresh', dueAt: NOW }),
    ];
    expect(selectDueItems(items, NOW)[0]!.id).toBe('fresh');
  });

  it('orders by predicted recall, so the most-at-risk item leads', () => {
    // `atRisk` is only slightly overdue but has low stability; `safe` has been
    // due far longer but is rock solid. Due date alone would get this wrong.
    const atRisk = reviewedItem({
      id: 'at-risk',
      stability: 2,
      lastReviewedAt: NOW - 6 * MS_PER_DAY,
      dueAt: NOW - MS_PER_DAY,
    });
    const safe = reviewedItem({
      id: 'safe',
      stability: 400,
      lastReviewedAt: NOW - 30 * MS_PER_DAY,
      dueAt: NOW - 20 * MS_PER_DAY,
    });

    expect(selectDueItems([safe, atRisk], NOW).map((i) => i.id)).toEqual(['at-risk', 'safe']);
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

describe('ratingFromAttempt', () => {
  it('maps a fast correct answer to Easy', () => {
    expect(ratingFromAttempt({ correct: true, elapsedMs: 2_000 })).toBe(Rating.Easy);
  });

  it('maps a normal correct answer to Good', () => {
    expect(ratingFromAttempt({ correct: true, elapsedMs: 8_000 })).toBe(Rating.Good);
  });

  it('maps a slow correct answer to Hard', () => {
    expect(ratingFromAttempt({ correct: true, elapsedMs: 20_000 })).toBe(Rating.Hard);
  });

  it('maps an accent slip to Hard even when fast', () => {
    expect(ratingFromAttempt({ correct: true, elapsedMs: 500, accentSlip: true })).toBe(Rating.Hard);
  });

  it('maps a hinted answer to Hard', () => {
    expect(ratingFromAttempt({ correct: true, elapsedMs: 500, usedHint: true })).toBe(Rating.Hard);
  });

  it('maps any incorrect answer to Again', () => {
    expect(ratingFromAttempt({ correct: false, elapsedMs: 100 })).toBe(Rating.Again);
    expect(ratingFromAttempt({ correct: false, elapsedMs: 60_000, usedHint: true })).toBe(Rating.Again);
  });
});

describe('defaults', () => {
  it('ships the 21-parameter FSRS-6 vector', () => {
    expect(DEFAULT_PARAMETERS).toHaveLength(21);
  });

  it('targets 90% retention out of the box', () => {
    expect(DEFAULT_DESIRED_RETENTION).toBe(0.9);
  });
});

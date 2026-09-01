/**
 * FSRS-6 — the Free Spaced Repetition Scheduler.
 *
 * This replaces the SM-2 implementation the app shipped with. SM-2 (1987)
 * tracks a single "ease factor" and multiplies the interval by it. FSRS models
 * memory with two separate variables, which is the substantive difference:
 *
 *   Stability (S)   how many days until recall probability falls to 90%
 *   Difficulty (D)  how much harder this item is than average, 1..10
 *
 * Because the model predicts a *probability* of recall, the schedule can be
 * driven by a target the learner actually cares about — "I want to remember
 * 90% of what I've learned" — instead of an opaque ease number. The open
 * srs-benchmark project reports FSRS predicting recall substantially more
 * accurately than SM-2 across a very large public review dataset, which in
 * practice means comparable retention for meaningfully fewer reviews.
 *
 * Formulas and default parameters follow the reference implementation
 * (open-spaced-repetition/py-fsrs) and the FSRS algorithm wiki. The comments
 * below mark the places where this app makes a choice the algorithm leaves
 * open — chiefly how a tap-based exercise attempt becomes a 1..4 rating.
 */

import type { ReviewItem } from '../types/progress';
import { MS_PER_DAY, startOfStudyDay } from './time';

/**
 * FSRS ratings. Unlike SM-2's 0..5 self-report, these are the four buttons a
 * reviewer actually presses.
 */
export const Rating = {
  Again: 1,
  Hard: 2,
  Good: 3,
  Easy: 4,
} as const;

export type FsrsRating = (typeof Rating)[keyof typeof Rating];

/** FSRS-6 default parameters (21), from the reference implementation. */
export const DEFAULT_PARAMETERS: readonly number[] = [
  0.212, 1.2931, 2.3065, 8.2956, 6.4133, 0.8334, 3.0194, 0.001, 1.8722, 0.1666, 0.796, 1.4835,
  0.0614, 0.2629, 1.6483, 0.6014, 1.8729, 0.5425, 0.0912, 0.0658, 0.1542,
];

/** Stability is clamped here so a catastrophic lapse can't drive it to zero. */
export const MIN_STABILITY = 0.001;
export const MIN_DIFFICULTY = 1;
export const MAX_DIFFICULTY = 10;
/** Two years. Beyond this the schedule is guesswork anyway. */
export const MAX_INTERVAL_DAYS = 730;

/** Default target: remember 90% of items at the moment they come up. */
export const DEFAULT_DESIRED_RETENTION = 0.9;

export interface FsrsConfig {
  parameters: readonly number[];
  desiredRetention: number;
  maximumIntervalDays: number;
  dayRolloverMinutes: number;
}

export const DEFAULT_CONFIG: FsrsConfig = {
  parameters: DEFAULT_PARAMETERS,
  desiredRetention: DEFAULT_DESIRED_RETENTION,
  maximumIntervalDays: MAX_INTERVAL_DAYS,
  dayRolloverMinutes: 0,
};

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

/** The forgetting-curve exponent, w20 negated. */
export function decayOf(parameters: readonly number[]): number {
  return -(parameters[20] ?? 0.1542);
}

/**
 * The constant that makes the curve pass through 90% at t = S.
 * factor = 0.9^(1/decay) - 1
 */
export function factorOf(parameters: readonly number[]): number {
  return Math.pow(0.9, 1 / decayOf(parameters)) - 1;
}

/**
 * Probability of recalling an item `elapsedDays` after the last review.
 * R(t,S) = (1 + FACTOR · t/S)^DECAY
 */
export function retrievability(
  elapsedDays: number,
  stability: number,
  parameters: readonly number[] = DEFAULT_PARAMETERS,
): number {
  if (stability <= 0) return 0;
  const days = Math.max(0, elapsedDays);
  return Math.pow(1 + factorOf(parameters) * (days / stability), decayOf(parameters));
}

/**
 * Days until recall probability decays to `desiredRetention`.
 * I = (S/FACTOR) · (retention^(1/DECAY) - 1)
 */
export function intervalFromStability(
  stability: number,
  config: FsrsConfig = DEFAULT_CONFIG,
): number {
  const { parameters, desiredRetention, maximumIntervalDays } = config;
  const raw = (stability / factorOf(parameters)) * (Math.pow(desiredRetention, 1 / decayOf(parameters)) - 1);
  return clamp(Math.round(raw), 1, maximumIntervalDays);
}

/** S0(G) = w[G-1] */
export function initialStability(
  rating: FsrsRating,
  parameters: readonly number[] = DEFAULT_PARAMETERS,
): number {
  return Math.max(MIN_STABILITY, parameters[rating - 1] ?? 1);
}

/** D0(G) = w4 - (e^(w5·(G-1)) - 1), clamped to 1..10 */
export function initialDifficulty(
  rating: FsrsRating,
  parameters: readonly number[] = DEFAULT_PARAMETERS,
): number {
  const w4 = parameters[4] ?? 6.4133;
  const w5 = parameters[5] ?? 0.8334;
  return clamp(w4 - (Math.exp(w5 * (rating - 1)) - 1), MIN_DIFFICULTY, MAX_DIFFICULTY);
}

/**
 * Difficulty update with mean reversion toward the "Easy" anchor.
 *
 * The linear-damping term `(10 - D)·delta/9` shrinks changes as difficulty
 * approaches its ceiling, and the reversion pulls slowly back toward the
 * anchor. Together they are what stops FSRS from falling into SM-2's "ease
 * hell", where a few lapses permanently trap an item at minimum ease.
 */
export function nextDifficulty(
  difficulty: number,
  rating: FsrsRating,
  parameters: readonly number[] = DEFAULT_PARAMETERS,
): number {
  const w6 = parameters[6] ?? 3.0194;
  const w7 = parameters[7] ?? 0.001;

  const delta = -(w6 * (rating - 3));
  const damped = difficulty + ((10 - difficulty) * delta) / 9;
  const target = initialDifficulty(Rating.Easy, parameters);

  return clamp(w7 * target + (1 - w7) * damped, MIN_DIFFICULTY, MAX_DIFFICULTY);
}

/** Stability after a successful recall. */
export function nextRecallStability(
  difficulty: number,
  stability: number,
  recallProbability: number,
  rating: FsrsRating,
  parameters: readonly number[] = DEFAULT_PARAMETERS,
): number {
  const w8 = parameters[8] ?? 1.8722;
  const w9 = parameters[9] ?? 0.1666;
  const w10 = parameters[10] ?? 0.796;
  const hardPenalty = rating === Rating.Hard ? (parameters[15] ?? 0.6014) : 1;
  const easyBonus = rating === Rating.Easy ? (parameters[16] ?? 1.8729) : 1;

  const growth =
    Math.exp(w8) *
    (11 - difficulty) *
    Math.pow(stability, -w9) *
    (Math.exp((1 - recallProbability) * w10) - 1) *
    hardPenalty *
    easyBonus;

  return Math.max(MIN_STABILITY, stability * (1 + growth));
}

/**
 * Stability after a lapse. Capped by the same-day path so a forgotten item
 * can never come out of a review *more* stable than it went in.
 */
export function nextForgetStability(
  difficulty: number,
  stability: number,
  recallProbability: number,
  parameters: readonly number[] = DEFAULT_PARAMETERS,
): number {
  const w11 = parameters[11] ?? 1.4835;
  const w12 = parameters[12] ?? 0.0614;
  const w13 = parameters[13] ?? 0.2629;
  const w14 = parameters[14] ?? 1.6483;
  const w17 = parameters[17] ?? 0.5425;
  const w18 = parameters[18] ?? 0.0912;

  const longTerm =
    w11 *
    Math.pow(difficulty, -w12) *
    (Math.pow(stability + 1, w13) - 1) *
    Math.exp((1 - recallProbability) * w14);

  const shortTerm = stability / Math.exp(w17 * w18);

  return Math.max(MIN_STABILITY, Math.min(longTerm, shortTerm));
}

/**
 * Stability for a repeat within the same day. Same-day reviews carry much
 * less information than spaced ones, so the gain is deliberately small.
 */
export function shortTermStability(
  stability: number,
  rating: FsrsRating,
  parameters: readonly number[] = DEFAULT_PARAMETERS,
): number {
  const w17 = parameters[17] ?? 0.5425;
  const w18 = parameters[18] ?? 0.0912;
  const w19 = parameters[19] ?? 0.0658;

  const increase = Math.exp(w17 * (rating - 3 + w18)) * Math.pow(stability, -w19);
  return Math.max(MIN_STABILITY, stability * Math.max(increase, 1));
}

// --- Scheduling ----------------------------------------------------------

/** A brand-new item, due immediately and with no memory state yet. */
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
    stability: null,
    difficulty: null,
    intervalDays: 0,
    repetitions: 0,
    dueAt: params.now,
    lastReviewedAt: null,
    lapses: 0,
  };
}

export interface ScheduleOptions extends Partial<FsrsConfig> {
  /** Epoch ms of the review. Injected so tests are deterministic. */
  now: number;
}

/**
 * Apply one review to an item, returning a new item. Pure: no clock reads,
 * no mutation of the input.
 *
 * Due dates are snapped to the start of the local day, so an item reviewed at
 * 23:50 with a one-day interval is due the next morning rather than the next
 * night.
 */
export function scheduleReview(
  item: ReviewItem,
  rating: FsrsRating,
  options: ScheduleOptions,
): ReviewItem {
  const config: FsrsConfig = { ...DEFAULT_CONFIG, ...options };
  const { parameters } = config;
  const { now } = options;

  const isNew = item.stability === null || item.difficulty === null;

  let stability: number;
  let difficulty: number;

  if (isNew) {
    stability = initialStability(rating, parameters);
    difficulty = initialDifficulty(rating, parameters);
  } else {
    const currentStability = item.stability as number;
    const currentDifficulty = item.difficulty as number;

    const elapsedDays =
      item.lastReviewedAt === null ? 0 : Math.max(0, (now - item.lastReviewedAt) / MS_PER_DAY);

    difficulty = nextDifficulty(currentDifficulty, rating, parameters);

    if (elapsedDays < 1) {
      // Same-day repeat: the item hasn't had a chance to be forgotten.
      stability = shortTermStability(currentStability, rating, parameters);
    } else {
      const recall = retrievability(elapsedDays, currentStability, parameters);
      stability =
        rating === Rating.Again
          ? nextForgetStability(currentDifficulty, currentStability, recall, parameters)
          : nextRecallStability(currentDifficulty, currentStability, recall, rating, parameters);
    }
  }

  const intervalDays = intervalFromStability(stability, config);
  const dueAt = startOfStudyDay(now, config.dayRolloverMinutes) + intervalDays * MS_PER_DAY;
  const lapsed = rating === Rating.Again;

  return {
    ...item,
    stability,
    difficulty,
    intervalDays,
    repetitions: lapsed ? 0 : item.repetitions + 1,
    dueAt,
    lastReviewedAt: now,
    lapses: lapsed ? item.lapses + 1 : item.lapses,
  };
}

export function isDue(item: ReviewItem, now: number): boolean {
  return item.dueAt <= now;
}

/**
 * Due items, most urgent first.
 *
 * Ordering by *current retrievability* rather than by due date is the point:
 * FSRS knows how close each item is to being forgotten, so the item most at
 * risk leads even if another has been due for longer. Items with no memory
 * state yet (never successfully reviewed) sort first. Ties break on id so the
 * order is stable across renders.
 */
export function selectDueItems(
  items: ReviewItem[],
  now: number,
  limit = Number.POSITIVE_INFINITY,
  parameters: readonly number[] = DEFAULT_PARAMETERS,
): ReviewItem[] {
  const riskOf = (item: ReviewItem): number => {
    if (item.stability === null || item.lastReviewedAt === null) return -1;
    const elapsedDays = Math.max(0, (now - item.lastReviewedAt) / MS_PER_DAY);
    return retrievability(elapsedDays, item.stability, parameters);
  };

  return items
    .filter((item) => isDue(item, now))
    .map((item) => ({ item, risk: riskOf(item) }))
    .sort((a, b) => {
      if (a.risk !== b.risk) return a.risk - b.risk;
      return a.item.id.localeCompare(b.item.id);
    })
    .slice(0, limit)
    .map((entry) => entry.item);
}

// --- Turning an exercise attempt into a rating ---------------------------

/** Under this, an answer counts as confident recall. */
export const FAST_ANSWER_MS = 4_000;
/** Over this, the learner was reasoning it out rather than recalling. */
export const SLOW_ANSWER_MS = 12_000;

/**
 * Translate an exercise attempt into an FSRS rating.
 *
 * FSRS expects a self-reported difficulty judgement, which an exercise app
 * doesn't collect. We infer one from what is observable:
 *
 *   Easy   correct and fast
 *   Good   correct
 *   Hard   correct but slow, hinted, or right words with wrong accents
 *   Again  incorrect
 *
 * Response latency as a proxy for recall confidence is an approximation: a
 * slow answer may mean a distracted learner rather than a weak memory. It
 * only ever moves a correct answer between Good and Hard/Easy, so the cost of
 * getting it wrong is one scheduling step, not a lost item.
 */
export function ratingFromAttempt(attempt: {
  correct: boolean;
  elapsedMs: number;
  usedHint?: boolean;
  accentSlip?: boolean;
}): FsrsRating {
  const { correct, elapsedMs, usedHint = false, accentSlip = false } = attempt;

  if (!correct) return Rating.Again;
  if (accentSlip || usedHint) return Rating.Hard;
  if (elapsedMs <= FAST_ANSWER_MS) return Rating.Easy;
  if (elapsedMs >= SLOW_ANSWER_MS) return Rating.Hard;
  return Rating.Good;
}

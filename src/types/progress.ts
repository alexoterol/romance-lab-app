/**
 * Progress types — everything that belongs to the user rather than the
 * course. Deliberately keyed by content *id* (never by array index) so
 * content can be re-ordered or expanded without touching user data.
 */

import type { LanguageCode } from './content';

/** Visual state of a lesson or unit on the course map. */
export type MasteryLevel = 'not_started' | 'in_progress' | 'practiced' | 'mastered';

export const MASTERY_ORDER: readonly MasteryLevel[] = [
  'not_started',
  'in_progress',
  'practiced',
  'mastered',
];

export interface LessonProgress {
  lessonId: string;
  unitId: string;
  mastery: MasteryLevel;
  /** Times the lesson has been completed end to end. */
  attempts: number;
  /** Best run accuracy, 0..1. */
  bestAccuracy: number;
  /** Most recent run accuracy, 0..1. */
  lastAccuracy: number;
  totalSeconds: number;
  lastCompletedAt: number | null;
}

/**
 * One FSRS-scheduled item. The subject is a sentence (see SentenceRef).
 *
 * `stability` and `difficulty` are the two-variable memory model; both are
 * null until the item has been reviewed at least once.
 */
export interface ReviewItem {
  id: string;
  topicId: string;
  lessonId: string;
  unitId: string;
  language: LanguageCode;
  /** Days until recall probability falls to 90%. Null before first review. */
  stability: number | null;
  /** How hard this item is relative to average, 1..10. Null before first review. */
  difficulty: number | null;
  /** Current inter-repetition interval, in days. */
  intervalDays: number;
  /** Consecutive successful reviews; resets to 0 on a lapse. */
  repetitions: number;
  /** Epoch ms at which the item becomes due. */
  dueAt: number;
  lastReviewedAt: number | null;
  lapses: number;
}

export interface StreakState {
  current: number;
  longest: number;
  /** Local date key `YYYY-MM-DD` of the last day a goal was met. */
  lastStudyDay: string | null;
  /** Unused freezes in the bank. */
  freezesAvailable: number;
  /** Date keys automatically covered by a freeze. */
  frozenDays: string[];
}

export interface DailyStat {
  /** `YYYY-MM-DD`, local time. */
  day: string;
  exercisesAnswered: number;
  exercisesCorrect: number;
  secondsStudied: number;
  lessonsCompleted: number;
  xpEarned: number;
}

export interface UserSettings {
  /** Exercises per day the learner is aiming for. */
  dailyGoal: number;
  reminderEnabled: boolean;
  /** Local time of day for the reminder, `HH:mm`. */
  reminderTime: string;
  /** Languages shown alongside the prompt in lessons. */
  comparisonLanguages: LanguageCode[];
  soundEnabled: boolean;
  hapticsEnabled: boolean;
  onboardingCompletedAt: number | null;
  startingCefr: string | null;
  /**
   * FSRS target: the probability of recalling an item when it comes up.
   * Higher means more reviews for stronger retention.
   */
  desiredRetention: number;
  /**
   * Lessons at or before this index in the course path are open regardless of
   * whether the previous one was attempted. Set by the placement check so a
   * confident learner doesn't have to grind through the basics; 0 means only
   * the first lesson is open by default.
   */
  unlockedThroughIndex: number;
}

export interface Achievement {
  id: string;
  unlockedAt: number;
}

export interface UserProgress {
  xp: number;
  lessons: Record<string, LessonProgress>;
  streak: StreakState;
  settings: UserSettings;
  achievements: Achievement[];
}

/** Result of one exercise attempt inside a lesson run. */
export interface ExerciseAttempt {
  exerciseId: string;
  sentenceIds: string[];
  topicId: string;
  correct: boolean;
  /** Milliseconds from render to submit. */
  elapsedMs: number;
  /** What the learner actually answered, for the mistakes list. */
  given: string;
  expected: string;
}

/** Aggregated outcome of a completed lesson or review session. */
export interface SessionResult {
  lessonId: string | null;
  unitId: string | null;
  kind: 'lesson' | 'review';
  attempts: ExerciseAttempt[];
  correctCount: number;
  totalCount: number;
  accuracy: number;
  elapsedSeconds: number;
  xpEarned: number;
  newAchievements: string[];
}

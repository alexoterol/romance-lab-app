/**
 * Commit a finished session to the database.
 *
 * This is the one place where a lesson result fans out into every store it
 * touches — lesson mastery, review schedules, the attempt log, daily stats, the
 * streak and achievements. Keeping it in a single function means the ordering
 * (and the "did today count?" decision) is written down once.
 */

import { getLesson } from '../content';
import {
  achievementRepo,
  attemptRepo,
  kvRepo,
  lessonProgressRepo,
  reviewRepo,
  statsRepo,
  type LoggedAttempt,
} from '../db/repositories';
import { accuracyOf, calculateXp, levelFromXp, masteryFor } from '../exercises/scoring';
import { createReviewItem, ratingFromAttempt, scheduleReview } from '../srs/fsrs';
import { dayKey } from '../srs/time';
import type { LanguageCode } from '../types/content';
import type {
  ExerciseAttempt,
  LessonProgress,
  ReviewItem,
  SessionResult,
  StreakState,
  UserSettings,
} from '../types/progress';
import { evaluateAchievements, unitsMasteredCount, type AchievementSnapshot } from './achievements';
import { applyStudyDay, type StreakUpdate } from './streak';
import { units } from '../content';

/**
 * An item whose memory stability reaches this many days counts as "known"
 * rather than "learning". Stability is used instead of the scheduled interval
 * so the count doesn't shift when the learner changes desired retention.
 */
export const MASTERED_STABILITY_DAYS = 21;

export interface CommitInput {
  result: SessionResult;
  settings: UserSettings;
  streak: StreakState;
  currentXp: number;
  existingProgress: Map<string, LessonProgress>;
  heldAchievements: Set<string>;
  now: number;
}

export interface CommitOutcome {
  xp: number;
  streak: StreakState;
  streakUpdate: StreakUpdate | null;
  newAchievements: string[];
  lessonProgress: LessonProgress | null;
  /** Sentence ids whose review schedule moved. */
  scheduledCount: number;
}

/** Language of a sentence id (`topic:index:lang`). */
function languageOf(sentenceId: string): LanguageCode | null {
  const parts = sentenceId.split(':');
  const code = parts[parts.length - 1];
  return code === 'es' || code === 'pt' || code === 'it' || code === 'fr' ? code : null;
}

function parseSentenceId(
  sentenceId: string,
): { topicId: string; exampleIndex: number; language: LanguageCode } | null {
  const parts = sentenceId.split(':');
  if (parts.length < 3) return null;
  const language = languageOf(sentenceId);
  if (!language) return null;
  return {
    topicId: parts.slice(0, parts.length - 2).join(':'),
    exampleIndex: Number(parts[parts.length - 2]),
    language,
  };
}

export async function commitSession(input: CommitInput): Promise<CommitOutcome> {
  const { result, settings, streak, currentXp, existingProgress, heldAchievements, now } = input;

  const today = dayKey(now);
  const xpEarned = result.xpEarned;
  const nextXp = currentXp + xpEarned;

  // --- 1. Lesson mastery ------------------------------------------------
  let lessonProgress: LessonProgress | null = null;

  if (result.kind === 'lesson' && result.lessonId) {
    const lesson = getLesson(result.lessonId);
    const previous = existingProgress.get(result.lessonId);
    const attempts = (previous?.attempts ?? 0) + 1;
    const bestAccuracy = Math.max(previous?.bestAccuracy ?? 0, result.accuracy);

    lessonProgress = {
      lessonId: result.lessonId,
      unitId: result.unitId ?? lesson?.unitId ?? previous?.unitId ?? '',
      attempts,
      bestAccuracy,
      lastAccuracy: result.accuracy,
      totalSeconds: (previous?.totalSeconds ?? 0) + result.elapsedSeconds,
      lastCompletedAt: now,
      mastery: masteryFor({ attempts, bestAccuracy, lastAccuracy: result.accuracy }),
    };

    await lessonProgressRepo.upsert(lessonProgress);
  }

  // --- 2. Spaced repetition --------------------------------------------
  // Seed first (no-op for items that already exist), then apply grades, so a
  // replayed lesson never resets a schedule the learner has already built up.
  const touchedIds = new Set<string>();
  for (const attempt of result.attempts) {
    for (const sentenceId of attempt.sentenceIds) touchedIds.add(sentenceId);
  }

  const seeds: ReviewItem[] = [];
  for (const sentenceId of touchedIds) {
    const parsed = parseSentenceId(sentenceId);
    if (!parsed) continue;
    seeds.push(
      createReviewItem({
        id: sentenceId,
        topicId: parsed.topicId,
        lessonId: result.lessonId ?? '',
        unitId: result.unitId ?? '',
        language: parsed.language,
        now,
      }),
    );
  }
  await reviewRepo.seedMissing(seeds);

  const existingItems = new Map((await reviewRepo.all()).map((item) => [item.id, item]));

  // An attempt can cover several sentences (matching, translation). Each gets
  // the same grade — the learner demonstrated the same thing about all of them.
  const updates = new Map<string, ReviewItem>();
  for (const attempt of result.attempts) {
    const rating = ratingFromAttempt({ correct: attempt.correct, elapsedMs: attempt.elapsedMs });
    for (const sentenceId of attempt.sentenceIds) {
      const base = updates.get(sentenceId) ?? existingItems.get(sentenceId);
      if (!base) continue;
      updates.set(
        sentenceId,
        scheduleReview(base, rating, { now, desiredRetention: settings.desiredRetention }),
      );
    }
  }
  await reviewRepo.upsertMany([...updates.values()]);

  // --- 3. Attempt log ---------------------------------------------------
  const logged: LoggedAttempt[] = result.attempts.map((attempt: ExerciseAttempt) => ({
    ...attempt,
    exerciseKind: attempt.exerciseId.split(':')[0] ?? 'unknown',
    lessonId: result.lessonId,
    unitId: result.unitId,
    createdAt: now,
  }));
  await attemptRepo.logMany(logged);

  // --- 4. Daily stats ---------------------------------------------------
  await statsRepo.accumulate(today, {
    exercisesAnswered: result.totalCount,
    exercisesCorrect: result.correctCount,
    secondsStudied: result.elapsedSeconds,
    lessonsCompleted: result.kind === 'lesson' ? 1 : 0,
    xpEarned,
  });

  await kvRepo.setXp(nextXp);

  // --- 5. Streak --------------------------------------------------------
  // The goal is counted against the whole day, not this session alone, so a
  // learner who does five exercises twice still gets credit.
  const todayStats = await statsRepo.forDay(today);
  const answeredToday = todayStats?.exercisesAnswered ?? result.totalCount;

  let streakUpdate: StreakUpdate | null = null;
  let nextStreak = streak;

  if (answeredToday >= settings.dailyGoal) {
    streakUpdate = applyStudyDay(streak, today);
    nextStreak = streakUpdate.streak;
    if (streakUpdate.extended) await kvRepo.setStreak(nextStreak);
  }

  // --- 6. Achievements --------------------------------------------------
  const allProgress = await lessonProgressRepo.all();
  const masteryByLesson = new Map(allProgress.map((p) => [p.lessonId, p.mastery]));
  const allStats = await statsRepo.all();
  const sentencesMastered = await reviewRepo.countMastered(MASTERED_STABILITY_DAYS);

  const languagesPracticed = new Set<LanguageCode>();
  for (const item of existingItems.values()) {
    if (item.repetitions > 0) languagesPracticed.add(item.language);
  }
  for (const attempt of result.attempts) {
    if (!attempt.correct) continue;
    for (const sentenceId of attempt.sentenceIds) {
      const language = languageOf(sentenceId);
      if (language) languagesPracticed.add(language);
    }
  }

  const snapshot: AchievementSnapshot = {
    lessonsCompleted: allProgress.filter((p) => p.attempts > 0).length,
    unitsMastered: unitsMasteredCount(units, masteryByLesson),
    perfectLessons: allProgress.filter((p) => p.bestAccuracy >= 1).length,
    currentStreak: nextStreak.current,
    longestStreak: nextStreak.longest,
    level: levelFromXp(nextXp).level,
    sentencesMastered,
    languagesPracticed: [...languagesPracticed],
    totalMinutesStudied: Math.round(
      allStats.reduce((sum, stat) => sum + stat.secondsStudied, 0) / 60,
    ),
  };

  const earned = evaluateAchievements(snapshot).filter((id) => !heldAchievements.has(id));
  const newAchievements = await achievementRepo.unlock(earned, now);

  return {
    xp: nextXp,
    streak: nextStreak,
    streakUpdate,
    newAchievements,
    lessonProgress,
    scheduledCount: updates.size,
  };
}

/** Build a SessionResult from raw attempts. Pure — no clock, no database. */
export function summarizeSession(params: {
  kind: SessionResult['kind'];
  lessonId: string | null;
  unitId: string | null;
  attempts: ExerciseAttempt[];
  elapsedSeconds: number;
}): SessionResult {
  const { kind, lessonId, unitId, attempts, elapsedSeconds } = params;
  const correctCount = attempts.filter((attempt) => attempt.correct).length;
  const totalCount = attempts.length;

  return {
    kind,
    lessonId,
    unitId,
    attempts,
    correctCount,
    totalCount,
    accuracy: accuracyOf(correctCount, totalCount),
    elapsedSeconds,
    xpEarned: calculateXp({ kind, correctCount, totalCount }),
    newAchievements: [],
  };
}

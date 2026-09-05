/**
 * Commit a finished session to the database.
 *
 * The shape here is deliberate, and it is a change from how this worked
 * before. A commit is three phases:
 *
 *   1. Read   — gather current state in one batch.
 *   2. Compute — derive every consequence purely, in memory.
 *   3. Write  — hand the whole thing to the ledger as one transaction.
 *
 * Previously the phases were interleaved: writes happened between reads, and
 * achievements were evaluated by re-reading tables that had just been written.
 * That made the commit non-atomic (a failure mid-way left XP awarded for a
 * session whose stats never landed) and made double submits count twice.
 *
 * Now the session id is generated when the session *starts*, so a retry after
 * a crash carries the same id and the ledger rejects it as a duplicate.
 */

import { getLesson, units } from '../content';
import { ledgerRepo, type CommitPayload } from '../db/ledger';
import {
  achievementRepo,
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
  StudySession,
  UserSettings,
} from '../types/progress';
import { evaluateAchievements, unitsMasteredCount, type AchievementSnapshot } from './achievements';
import { applyStudyDay, type StreakUpdate } from './streak';

/**
 * An item whose memory stability reaches this many days counts as "known"
 * rather than "learning". Stability is used instead of the scheduled interval
 * so the count doesn't shift when the learner changes desired retention.
 */
export const MASTERED_STABILITY_DAYS = 21;

/** Ledger schema version stamped onto each row. */
export const LEDGER_SCHEMA_VERSION = 3;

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
  /** False when the ledger already held this session id. */
  committed: boolean;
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

  const unchanged: CommitOutcome = {
    xp: currentXp,
    streak,
    streakUpdate: null,
    newAchievements: [],
    lessonProgress: null,
    scheduledCount: 0,
    committed: false,
  };

  // Cheap pre-check. The ledger's primary key is still the real guard — this
  // just avoids doing the work when we already know the answer.
  if (await ledgerRepo.exists(result.sessionId)) return unchanged;

  const today = dayKey(now);
  const nextXp = currentXp + result.xpEarned;

  // --- Phase 1: read -----------------------------------------------------
  const [existingItemList, allProgressBefore, allStats] = await Promise.all([
    reviewRepo.all(),
    lessonProgressRepo.all(),
    statsRepo.all(),
  ]);
  const existingItems = new Map(existingItemList.map((item) => [item.id, item]));

  // --- Phase 2: compute --------------------------------------------------

  // Lesson mastery.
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
  }

  // Spaced repetition. Seeds cover sentences the learner has never seen;
  // updates apply the FSRS rating to those that already have memory state.
  const touchedIds = new Set<string>();
  for (const attempt of result.attempts) {
    for (const sentenceId of attempt.sentenceIds) touchedIds.add(sentenceId);
  }

  const reviewSeeds: ReviewItem[] = [];
  for (const sentenceId of touchedIds) {
    if (existingItems.has(sentenceId)) continue;
    const parsed = parseSentenceId(sentenceId);
    if (!parsed) continue;
    const seed = createReviewItem({
      id: sentenceId,
      topicId: parsed.topicId,
      lessonId: result.lessonId ?? '',
      unitId: result.unitId ?? '',
      language: parsed.language,
      now,
    });
    reviewSeeds.push(seed);
    // So the update pass below can schedule a brand-new item in the same go.
    existingItems.set(sentenceId, seed);
  }

  // An attempt can cover several sentences (matching, translation). Each gets
  // the same rating — the learner demonstrated the same thing about all of them.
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

  const attempts: LoggedAttempt[] = result.attempts.map((attempt: ExerciseAttempt) => ({
    ...attempt,
    exerciseKind: attempt.exerciseId.split(':')[0] ?? 'unknown',
    lessonId: result.lessonId,
    unitId: result.unitId,
    createdAt: now,
    sessionId: result.sessionId,
  }));

  // Streak. The goal is measured against the whole day, not this session
  // alone, so a learner who does five exercises twice still gets credit.
  const answeredToday =
    (allStats.find((stat) => stat.day === today)?.exercisesAnswered ?? 0) + result.totalCount;

  let streakUpdate: StreakUpdate | null = null;
  let nextStreak = streak;
  if (answeredToday >= settings.dailyGoal) {
    streakUpdate = applyStudyDay(streak, today);
    nextStreak = streakUpdate.streak;
  }

  // Achievements, evaluated against the *projected* post-commit state rather
  // than by re-reading tables mid-transaction.
  const projectedProgress = new Map(allProgressBefore.map((p) => [p.lessonId, p]));
  if (lessonProgress) projectedProgress.set(lessonProgress.lessonId, lessonProgress);

  const masteryByLesson = new Map(
    [...projectedProgress.values()].map((p) => [p.lessonId, p.mastery]),
  );

  const projectedItems = new Map(existingItems);
  for (const [id, item] of updates) projectedItems.set(id, item);

  const sentencesMastered = [...projectedItems.values()].filter(
    (item) => (item.stability ?? 0) >= MASTERED_STABILITY_DAYS,
  ).length;

  const languagesPracticed = new Set<LanguageCode>();
  for (const item of projectedItems.values()) {
    if (item.repetitions > 0) languagesPracticed.add(item.language);
  }

  const totalSecondsStudied =
    allStats.reduce((sum, stat) => sum + stat.secondsStudied, 0) + result.elapsedSeconds;

  const snapshot: AchievementSnapshot = {
    lessonsCompleted: [...projectedProgress.values()].filter((p) => p.attempts > 0).length,
    unitsMastered: unitsMasteredCount(units, masteryByLesson),
    perfectLessons: [...projectedProgress.values()].filter((p) => p.bestAccuracy >= 1).length,
    currentStreak: nextStreak.current,
    longestStreak: nextStreak.longest,
    level: levelFromXp(nextXp).level,
    sentencesMastered,
    languagesPracticed: [...languagesPracticed],
    totalMinutesStudied: Math.round(totalSecondsStudied / 60),
  };

  const candidateAchievements = evaluateAchievements(snapshot).filter(
    (id) => !heldAchievements.has(id),
  );

  const session: StudySession = {
    id: result.sessionId,
    kind: result.kind,
    lessonId: result.lessonId,
    unitId: result.unitId,
    startedAt: result.startedAt,
    endedAt: result.endedAt,
    activeMs: result.activeMs,
    totalCount: result.totalCount,
    correctCount: result.correctCount,
    accuracy: result.accuracy,
    xpEarned: result.xpEarned,
    schemaVersion: LEDGER_SCHEMA_VERSION,
  };

  const payload: CommitPayload = {
    session,
    day: today,
    lessonProgress,
    reviewSeeds,
    reviewUpdates: [...updates.values()],
    attempts,
    xp: nextXp,
    streak: streakUpdate?.extended ? nextStreak : null,
    achievementIds: candidateAchievements,
    now,
  };

  // --- Phase 3: write ----------------------------------------------------
  const receipt = await ledgerRepo.commit(payload);

  // Lost a race with another commit of the same id.
  if (!receipt.committed) return unchanged;

  return {
    xp: nextXp,
    streak: nextStreak,
    streakUpdate,
    newAchievements: receipt.unlocked,
    lessonProgress,
    scheduledCount: updates.size,
    committed: true,
  };
}

/**
 * Build a SessionResult from raw attempts. Pure — no clock, no database.
 *
 * `activeMs` is the sum of per-exercise answering time, not wall-clock
 * `endedAt - startedAt`: a session left open in the background must not book
 * that time as study.
 */
export function summarizeSession(params: {
  sessionId: string;
  kind: SessionResult['kind'];
  lessonId: string | null;
  unitId: string | null;
  attempts: ExerciseAttempt[];
  startedAt: number;
  endedAt: number;
  activeMs: number;
}): SessionResult {
  const { sessionId, kind, lessonId, unitId, attempts, startedAt, endedAt, activeMs } = params;
  const correctCount = attempts.filter((attempt) => attempt.correct).length;
  const totalCount = attempts.length;

  return {
    sessionId,
    kind,
    lessonId,
    unitId,
    attempts,
    correctCount,
    totalCount,
    accuracy: accuracyOf(correctCount, totalCount),
    startedAt,
    endedAt,
    activeMs,
    elapsedSeconds: Math.round(activeMs / 1000),
    xpEarned: calculateXp({ kind, correctCount, totalCount }),
    newAchievements: [],
  };
}

/** Achievements the learner already holds, for the commit input. */
export async function loadHeldAchievements(): Promise<Set<string>> {
  const rows = await achievementRepo.all();
  return new Set(rows.map((row) => row.id));
}

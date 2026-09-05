/**
 * Data access. SQL lives here and in ./ledger.ts (which owns the transactional
 * session commit); the rest of the codebase talks in domain types and never
 * sees a row shape.
 */

import type {
  Achievement,
  DailyStat,
  ExerciseAttempt,
  LessonProgress,
  MasteryLevel,
  ReviewItem,
  StreakState,
  UserSettings,
} from '../types/progress';
import type { LanguageCode } from '../types/content';
import { getDatabase } from './client';
import { KV_KEYS } from './schema';

// --- Row shapes ----------------------------------------------------------

interface LessonProgressRow {
  lesson_id: string;
  unit_id: string;
  mastery: string;
  attempts: number;
  best_accuracy: number;
  last_accuracy: number;
  total_seconds: number;
  last_completed_at: number | null;
}

interface ReviewItemRow {
  id: string;
  topic_id: string;
  lesson_id: string;
  unit_id: string;
  language: string;
  stability: number | null;
  difficulty: number | null;
  interval_days: number;
  repetitions: number;
  due_at: number;
  last_reviewed_at: number | null;
  lapses: number;
}

interface DailyStatRow {
  day: string;
  exercises_answered: number;
  exercises_correct: number;
  seconds_studied: number;
  lessons_completed: number;
  xp_earned: number;
}

function toLessonProgress(row: LessonProgressRow): LessonProgress {
  return {
    lessonId: row.lesson_id,
    unitId: row.unit_id,
    mastery: row.mastery as MasteryLevel,
    attempts: row.attempts,
    bestAccuracy: row.best_accuracy,
    lastAccuracy: row.last_accuracy,
    totalSeconds: row.total_seconds,
    lastCompletedAt: row.last_completed_at,
  };
}

function toReviewItem(row: ReviewItemRow): ReviewItem {
  return {
    id: row.id,
    topicId: row.topic_id,
    lessonId: row.lesson_id,
    unitId: row.unit_id,
    language: row.language as LanguageCode,
    stability: row.stability,
    difficulty: row.difficulty,
    intervalDays: row.interval_days,
    repetitions: row.repetitions,
    dueAt: row.due_at,
    lastReviewedAt: row.last_reviewed_at,
    lapses: row.lapses,
  };
}

function toDailyStat(row: DailyStatRow): DailyStat {
  return {
    day: row.day,
    exercisesAnswered: row.exercises_answered,
    exercisesCorrect: row.exercises_correct,
    secondsStudied: row.seconds_studied,
    lessonsCompleted: row.lessons_completed,
    xpEarned: row.xp_earned,
  };
}

// --- Lesson progress -----------------------------------------------------

export const lessonProgressRepo = {
  async all(): Promise<LessonProgress[]> {
    const db = await getDatabase();
    const rows = await db.getAllAsync<LessonProgressRow>('SELECT * FROM lesson_progress');
    return rows.map(toLessonProgress);
  },

  async upsert(progress: LessonProgress): Promise<void> {
    const db = await getDatabase();
    await db.runAsync(
      `INSERT INTO lesson_progress
         (lesson_id, unit_id, mastery, attempts, best_accuracy, last_accuracy, total_seconds, last_completed_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)
       ON CONFLICT(lesson_id) DO UPDATE SET
         mastery = excluded.mastery,
         attempts = excluded.attempts,
         best_accuracy = excluded.best_accuracy,
         last_accuracy = excluded.last_accuracy,
         total_seconds = excluded.total_seconds,
         last_completed_at = excluded.last_completed_at`,
      [
        progress.lessonId,
        progress.unitId,
        progress.mastery,
        progress.attempts,
        progress.bestAccuracy,
        progress.lastAccuracy,
        progress.totalSeconds,
        progress.lastCompletedAt,
      ],
    );
  },
};

// --- Review items --------------------------------------------------------

export const reviewRepo = {
  async all(): Promise<ReviewItem[]> {
    const db = await getDatabase();
    const rows = await db.getAllAsync<ReviewItemRow>('SELECT * FROM review_items');
    return rows.map(toReviewItem);
  },

  async due(now: number, limit = 50): Promise<ReviewItem[]> {
    const db = await getDatabase();
    const rows = await db.getAllAsync<ReviewItemRow>(
      // Never-reviewed items first, then longest overdue. Final ordering by
      // predicted recall is done in selectDueItems(), which needs the model.
      `SELECT * FROM review_items
       WHERE due_at <= ?
       ORDER BY (stability IS NULL) DESC, due_at ASC, id ASC
       LIMIT ?`,
      [now, limit],
    );
    return rows.map(toReviewItem);
  },

  async dueCount(now: number): Promise<number> {
    const db = await getDatabase();
    const row = await db.getFirstAsync<{ count: number }>(
      'SELECT COUNT(*) AS count FROM review_items WHERE due_at <= ?',
      [now],
    );
    return row?.count ?? 0;
  },

  async countAll(): Promise<number> {
    const db = await getDatabase();
    const row = await db.getFirstAsync<{ count: number }>('SELECT COUNT(*) AS count FROM review_items');
    return row?.count ?? 0;
  },

  /**
   * Items whose memory stability has grown past the "learned it" threshold.
   * Stability rather than interval, so the count doesn't move when the
   * learner changes their desired retention.
   */
  async countMastered(minStabilityDays: number): Promise<number> {
    const db = await getDatabase();
    const row = await db.getFirstAsync<{ count: number }>(
      'SELECT COUNT(*) AS count FROM review_items WHERE stability >= ?',
      [minStabilityDays],
    );
    return row?.count ?? 0;
  },

  async upsertMany(items: ReviewItem[]): Promise<void> {
    if (items.length === 0) return;
    const db = await getDatabase();
    await db.withTransactionAsync(async () => {
      for (const item of items) {
        await db.runAsync(
          `INSERT INTO review_items
             (id, topic_id, lesson_id, unit_id, language, stability, difficulty, interval_days,
              repetitions, due_at, last_reviewed_at, lapses)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
           ON CONFLICT(id) DO UPDATE SET
             stability = excluded.stability,
             difficulty = excluded.difficulty,
             interval_days = excluded.interval_days,
             repetitions = excluded.repetitions,
             due_at = excluded.due_at,
             last_reviewed_at = excluded.last_reviewed_at,
             lapses = excluded.lapses`,
          [
            item.id,
            item.topicId,
            item.lessonId,
            item.unitId,
            item.language,
            item.stability,
            item.difficulty,
            item.intervalDays,
            item.repetitions,
            item.dueAt,
            item.lastReviewedAt,
            item.lapses,
          ],
        );
      }
    });
  },

  /**
   * Insert items that don't exist yet, leaving existing schedules alone —
   * replaying a lesson must not reset what the learner has already earned.
   */
  async seedMissing(items: ReviewItem[]): Promise<void> {
    if (items.length === 0) return;
    const db = await getDatabase();
    await db.withTransactionAsync(async () => {
      for (const item of items) {
        await db.runAsync(
          `INSERT OR IGNORE INTO review_items
             (id, topic_id, lesson_id, unit_id, language, stability, difficulty, interval_days,
              repetitions, due_at, last_reviewed_at, lapses)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          [
            item.id,
            item.topicId,
            item.lessonId,
            item.unitId,
            item.language,
            item.stability,
            item.difficulty,
            item.intervalDays,
            item.repetitions,
            item.dueAt,
            item.lastReviewedAt,
            item.lapses,
          ],
        );
      }
    });
  },
};

// --- Daily stats ---------------------------------------------------------

export const statsRepo = {
  async range(fromDay: string, toDay: string): Promise<DailyStat[]> {
    const db = await getDatabase();
    const rows = await db.getAllAsync<DailyStatRow>(
      'SELECT * FROM daily_stats WHERE day >= ? AND day <= ? ORDER BY day ASC',
      [fromDay, toDay],
    );
    return rows.map(toDailyStat);
  },

  async forDay(day: string): Promise<DailyStat | null> {
    const db = await getDatabase();
    const row = await db.getFirstAsync<DailyStatRow>('SELECT * FROM daily_stats WHERE day = ?', [day]);
    return row ? toDailyStat(row) : null;
  },

  async all(): Promise<DailyStat[]> {
    const db = await getDatabase();
    const rows = await db.getAllAsync<DailyStatRow>('SELECT * FROM daily_stats ORDER BY day ASC');
    return rows.map(toDailyStat);
  },

  /** Add to today's counters, creating the row on first activity of the day. */
  async accumulate(day: string, delta: Partial<Omit<DailyStat, 'day'>>): Promise<void> {
    const db = await getDatabase();
    await db.runAsync(
      `INSERT INTO daily_stats
         (day, exercises_answered, exercises_correct, seconds_studied, lessons_completed, xp_earned)
       VALUES (?, ?, ?, ?, ?, ?)
       ON CONFLICT(day) DO UPDATE SET
         exercises_answered = exercises_answered + excluded.exercises_answered,
         exercises_correct  = exercises_correct  + excluded.exercises_correct,
         seconds_studied    = seconds_studied    + excluded.seconds_studied,
         lessons_completed  = lessons_completed  + excluded.lessons_completed,
         xp_earned          = xp_earned          + excluded.xp_earned`,
      [
        day,
        delta.exercisesAnswered ?? 0,
        delta.exercisesCorrect ?? 0,
        delta.secondsStudied ?? 0,
        delta.lessonsCompleted ?? 0,
        delta.xpEarned ?? 0,
      ],
    );
  },
};

// --- Attempt log ---------------------------------------------------------

export interface LoggedAttempt extends ExerciseAttempt {
  exerciseKind: string;
  lessonId: string | null;
  unitId: string | null;
  createdAt: number;
  /** Ties the answer back to its ledger row. */
  sessionId: string;
}

export const attemptRepo = {
  async logMany(attempts: LoggedAttempt[]): Promise<void> {
    if (attempts.length === 0) return;
    const db = await getDatabase();
    await db.withTransactionAsync(async () => {
      for (const attempt of attempts) {
        await db.runAsync(
          `INSERT INTO attempt_log
             (exercise_id, exercise_kind, topic_id, lesson_id, unit_id, sentence_ids,
              correct, elapsed_ms, given, expected, created_at)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          [
            attempt.exerciseId,
            attempt.exerciseKind,
            attempt.topicId,
            attempt.lessonId,
            attempt.unitId,
            attempt.sentenceIds.join(','),
            attempt.correct ? 1 : 0,
            attempt.elapsedMs,
            attempt.given,
            attempt.expected,
            attempt.createdAt,
          ],
        );
      }
    });
  },

  /** Accuracy per unit, for the strongest/weakest areas panel. */
  async accuracyByUnit(): Promise<{ unitId: string; correct: number; total: number }[]> {
    const db = await getDatabase();
    return db.getAllAsync<{ unitId: string; correct: number; total: number }>(
      `SELECT unit_id AS unitId,
              SUM(correct) AS correct,
              COUNT(*) AS total
       FROM attempt_log
       WHERE unit_id IS NOT NULL
       GROUP BY unit_id`,
    );
  },

  /** Recent misses, newest first — the "mistakes to review" list. */
  async recentMistakes(limit = 20): Promise<
    { topicId: string; sentenceIds: string; given: string; expected: string; createdAt: number }[]
  > {
    const db = await getDatabase();
    return db.getAllAsync(
      `SELECT topic_id AS topicId, sentence_ids AS sentenceIds, given, expected, created_at AS createdAt
       FROM attempt_log
       WHERE correct = 0
       ORDER BY created_at DESC
       LIMIT ?`,
      [limit],
    );
  },
};

// --- Achievements --------------------------------------------------------

export const achievementRepo = {
  async all(): Promise<Achievement[]> {
    const db = await getDatabase();
    const rows = await db.getAllAsync<{ id: string; unlocked_at: number }>(
      'SELECT * FROM achievements ORDER BY unlocked_at ASC',
    );
    return rows.map((row) => ({ id: row.id, unlockedAt: row.unlocked_at }));
  },

  /** Returns the ids that were newly unlocked (already-held ones are ignored). */
  async unlock(ids: string[], now: number): Promise<string[]> {
    if (ids.length === 0) return [];
    const db = await getDatabase();
    const newlyUnlocked: string[] = [];
    await db.withTransactionAsync(async () => {
      for (const id of ids) {
        const result = await db.runAsync(
          'INSERT OR IGNORE INTO achievements (id, unlocked_at) VALUES (?, ?)',
          [id, now],
        );
        if (result.changes > 0) newlyUnlocked.push(id);
      }
    });
    return newlyUnlocked;
  },
};

// --- Key/value singletons ------------------------------------------------

async function readJson<T>(key: string, fallback: T): Promise<T> {
  const db = await getDatabase();
  const row = await db.getFirstAsync<{ value: string }>('SELECT value FROM key_value WHERE key = ?', [
    key,
  ]);
  if (!row) return fallback;
  try {
    return JSON.parse(row.value) as T;
  } catch {
    return fallback;
  }
}

async function writeJson(key: string, value: unknown): Promise<void> {
  const db = await getDatabase();
  await db.runAsync(
    `INSERT INTO key_value (key, value) VALUES (?, ?)
     ON CONFLICT(key) DO UPDATE SET value = excluded.value`,
    [key, JSON.stringify(value)],
  );
}

export const kvRepo = {
  getXp: () => readJson<number>(KV_KEYS.xp, 0),
  setXp: (xp: number) => writeJson(KV_KEYS.xp, xp),

  getStreak: (fallback: StreakState) => readJson<StreakState>(KV_KEYS.streak, fallback),
  setStreak: (streak: StreakState) => writeJson(KV_KEYS.streak, streak),

  getSettings: (fallback: UserSettings) => readJson<UserSettings>(KV_KEYS.settings, fallback),
  setSettings: (settings: UserSettings) => writeJson(KV_KEYS.settings, settings),
};

/** Wipes user data. Content is untouched — it isn't in the database. */
export async function resetAllProgress(): Promise<void> {
  const db = await getDatabase();
  await db.execAsync(`
    DELETE FROM lesson_progress;
    DELETE FROM review_items;
    DELETE FROM daily_stats;
    DELETE FROM achievements;
    DELETE FROM attempt_log;
    DELETE FROM study_sessions;
    DELETE FROM key_value;
  `);
}

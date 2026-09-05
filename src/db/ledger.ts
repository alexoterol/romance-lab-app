/**
 * The study-session ledger — the app's book of record.
 *
 * Before this existed, finishing a lesson fanned out into five tables with no
 * record that the session itself had happened: XP was a bare counter, daily
 * stats were blind increments, and nothing could be audited or recomputed. Two
 * consequences, both real bugs:
 *
 *   - A crash or an exception between those writes left permanently
 *     inconsistent state — XP awarded for a session whose stats never landed.
 *   - A double submit (fast double tap, a remount) counted a session twice,
 *     and nothing downstream could tell.
 *
 * Every commit now writes exactly one ledger row *and* all of its side effects
 * inside a single transaction. The row's primary key is a client-generated
 * UUID that doubles as the idempotency key: a replayed commit hits the
 * conflict, writes nothing, and says so.
 *
 * Because XP and daily stats are now derived from rows that are still here,
 * drift between the ledger and its aggregates is detectable and repairable —
 * see progress/reconcile.ts.
 */

import type {
  DailyStat,
  LessonProgress,
  ReviewItem,
  StreakState,
  StudySession,
} from '../types/progress';
import { getDatabase } from './client';
import {
  ATTEMPT_LOG_MAX_ROWS,
  ATTEMPT_LOG_RETENTION_DAYS,
  KV_KEYS,
  MAX_STORED_ANSWER_CHARS,
} from './schema';
import type { LoggedAttempt } from './repositories';

interface StudySessionRow {
  id: string;
  kind: string;
  lesson_id: string | null;
  unit_id: string | null;
  started_at: number;
  ended_at: number;
  active_ms: number;
  total_count: number;
  correct_count: number;
  accuracy: number;
  xp_earned: number;
  schema_version: number;
  day: string;
}

function toStudySession(row: StudySessionRow): StudySession {
  return {
    id: row.id,
    kind: row.kind as StudySession['kind'],
    lessonId: row.lesson_id,
    unitId: row.unit_id,
    startedAt: row.started_at,
    endedAt: row.ended_at,
    activeMs: row.active_ms,
    totalCount: row.total_count,
    correctCount: row.correct_count,
    accuracy: row.accuracy,
    xpEarned: row.xp_earned,
    schemaVersion: row.schema_version,
  };
}

/** The learner controls this text, so bound it before it reaches storage. */
function clampStored(value: string): string {
  return value.length > MAX_STORED_ANSWER_CHARS ? value.slice(0, MAX_STORED_ANSWER_CHARS) : value;
}

/** Everything one finished session changes, computed before any write. */
export interface CommitPayload {
  session: StudySession;
  /** Local date key the session is booked against. */
  day: string;
  lessonProgress: LessonProgress | null;
  reviewSeeds: ReviewItem[];
  reviewUpdates: ReviewItem[];
  attempts: LoggedAttempt[];
  /** Absolute XP total after this session. */
  xp: number;
  /** Null when the session didn't move the streak. */
  streak: StreakState | null;
  /** Ids to unlock; already-held ones are ignored by the INSERT. */
  achievementIds: string[];
  now: number;
}

export interface CommitReceipt {
  /** False when the session id was already in the ledger. */
  committed: boolean;
  /** Achievements genuinely unlocked by this commit. */
  unlocked: string[];
}

export const ledgerRepo = {
  async exists(sessionId: string): Promise<boolean> {
    const db = await getDatabase();
    const row = await db.getFirstAsync<{ one: number }>(
      'SELECT 1 AS one FROM study_sessions WHERE id = ?',
      [sessionId],
    );
    return Boolean(row);
  },

  /**
   * Write a finished session and every one of its side effects atomically.
   * Either the whole session lands or none of it does.
   */
  async commit(payload: CommitPayload): Promise<CommitReceipt> {
    const db = await getDatabase();
    const unlocked: string[] = [];
    let committed = false;

    await db.withTransactionAsync(async () => {
      const insert = await db.runAsync(
        `INSERT OR IGNORE INTO study_sessions
           (id, kind, lesson_id, unit_id, started_at, ended_at, active_ms,
            total_count, correct_count, accuracy, xp_earned, schema_version, day)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          payload.session.id,
          payload.session.kind,
          payload.session.lessonId,
          payload.session.unitId,
          payload.session.startedAt,
          payload.session.endedAt,
          payload.session.activeMs,
          payload.session.totalCount,
          payload.session.correctCount,
          payload.session.accuracy,
          payload.session.xpEarned,
          payload.session.schemaVersion,
          payload.day,
        ],
      );

      // Already recorded: a retry, a double tap, or a remount. Stop before any
      // side effect so nothing is counted twice.
      if (insert.changes === 0) return;
      committed = true;

      if (payload.lessonProgress) {
        const progress = payload.lessonProgress;
        await db.runAsync(
          `INSERT INTO lesson_progress
             (lesson_id, unit_id, mastery, attempts, best_accuracy, last_accuracy,
              total_seconds, last_completed_at)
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
      }

      for (const item of payload.reviewSeeds) {
        await db.runAsync(
          `INSERT OR IGNORE INTO review_items
             (id, topic_id, lesson_id, unit_id, language, stability, difficulty,
              interval_days, repetitions, due_at, last_reviewed_at, lapses)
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

      for (const item of payload.reviewUpdates) {
        await db.runAsync(
          `UPDATE review_items
              SET stability = ?, difficulty = ?, interval_days = ?, repetitions = ?,
                  due_at = ?, last_reviewed_at = ?, lapses = ?
            WHERE id = ?`,
          [
            item.stability,
            item.difficulty,
            item.intervalDays,
            item.repetitions,
            item.dueAt,
            item.lastReviewedAt,
            item.lapses,
            item.id,
          ],
        );
      }

      for (const attempt of payload.attempts) {
        await db.runAsync(
          `INSERT INTO attempt_log
             (exercise_id, exercise_kind, topic_id, lesson_id, unit_id, sentence_ids,
              correct, elapsed_ms, given, expected, created_at, session_id)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          [
            attempt.exerciseId,
            attempt.exerciseKind,
            attempt.topicId,
            attempt.lessonId,
            attempt.unitId,
            attempt.sentenceIds.join(','),
            attempt.correct ? 1 : 0,
            attempt.elapsedMs,
            clampStored(attempt.given),
            clampStored(attempt.expected),
            attempt.createdAt,
            attempt.sessionId,
          ],
        );
      }

      await db.runAsync(
        `INSERT INTO daily_stats
           (day, exercises_answered, exercises_correct, seconds_studied,
            lessons_completed, xp_earned)
         VALUES (?, ?, ?, ?, ?, ?)
         ON CONFLICT(day) DO UPDATE SET
           exercises_answered = exercises_answered + excluded.exercises_answered,
           exercises_correct  = exercises_correct  + excluded.exercises_correct,
           seconds_studied    = seconds_studied    + excluded.seconds_studied,
           lessons_completed  = lessons_completed  + excluded.lessons_completed,
           xp_earned          = xp_earned          + excluded.xp_earned`,
        [
          payload.day,
          payload.session.totalCount,
          payload.session.correctCount,
          Math.round(payload.session.activeMs / 1000),
          payload.session.kind === 'lesson' ? 1 : 0,
          payload.session.xpEarned,
        ],
      );

      await db.runAsync(
        `INSERT INTO key_value (key, value) VALUES (?, ?)
         ON CONFLICT(key) DO UPDATE SET value = excluded.value`,
        [KV_KEYS.xp, JSON.stringify(payload.xp)],
      );

      if (payload.streak) {
        await db.runAsync(
          `INSERT INTO key_value (key, value) VALUES (?, ?)
           ON CONFLICT(key) DO UPDATE SET value = excluded.value`,
          [KV_KEYS.streak, JSON.stringify(payload.streak)],
        );
      }

      for (const id of payload.achievementIds) {
        const result = await db.runAsync(
          'INSERT OR IGNORE INTO achievements (id, unlocked_at) VALUES (?, ?)',
          [id, payload.now],
        );
        if (result.changes > 0) unlocked.push(id);
      }
    });

    return { committed, unlocked };
  },

  async all(): Promise<StudySession[]> {
    const db = await getDatabase();
    const rows = await db.getAllAsync<StudySessionRow>(
      'SELECT * FROM study_sessions ORDER BY ended_at ASC',
    );
    return rows.map(toStudySession);
  },

  async recent(limit = 30): Promise<StudySession[]> {
    const db = await getDatabase();
    const rows = await db.getAllAsync<StudySessionRow>(
      'SELECT * FROM study_sessions ORDER BY ended_at DESC LIMIT ?',
      [limit],
    );
    return rows.map(toStudySession);
  },

  async count(): Promise<number> {
    const db = await getDatabase();
    const row = await db.getFirstAsync<{ count: number }>(
      'SELECT COUNT(*) AS count FROM study_sessions',
    );
    return row?.count ?? 0;
  },

  /** Aggregates straight from the ledger, for reconciliation. */
  async totals(): Promise<{ xp: number; answered: number; correct: number; activeMs: number }> {
    const db = await getDatabase();
    const row = await db.getFirstAsync<{
      xp: number | null;
      answered: number | null;
      correct: number | null;
      activeMs: number | null;
    }>(
      `SELECT SUM(xp_earned) AS xp,
              SUM(total_count) AS answered,
              SUM(correct_count) AS correct,
              SUM(active_ms) AS activeMs
         FROM study_sessions`,
    );
    return {
      xp: row?.xp ?? 0,
      answered: row?.answered ?? 0,
      correct: row?.correct ?? 0,
      activeMs: row?.activeMs ?? 0,
    };
  },

  /** Per-day aggregates recomputed from the ledger. */
  async dailyTotals(): Promise<DailyStat[]> {
    const db = await getDatabase();
    const rows = await db.getAllAsync<{
      day: string;
      answered: number;
      correct: number;
      activeMs: number;
      lessons: number;
      xp: number;
    }>(
      `SELECT day,
              SUM(total_count) AS answered,
              SUM(correct_count) AS correct,
              SUM(active_ms) AS activeMs,
              SUM(CASE WHEN kind = 'lesson' THEN 1 ELSE 0 END) AS lessons,
              SUM(xp_earned) AS xp
         FROM study_sessions
        GROUP BY day
        ORDER BY day ASC`,
    );

    return rows.map((row) => ({
      day: row.day,
      exercisesAnswered: row.answered,
      exercisesCorrect: row.correct,
      secondsStudied: Math.round(row.activeMs / 1000),
      lessonsCompleted: row.lessons,
      xpEarned: row.xp,
    }));
  },

  /**
   * Replace the derived daily_stats table with values recomputed from the
   * ledger, and reset the XP counter to the ledger's sum. The repair path for
   * reconciliation.
   */
  async rebuildDerivedTotals(): Promise<{ days: number; xp: number }> {
    const db = await getDatabase();
    let days = 0;
    let xp = 0;

    await db.withTransactionAsync(async () => {
      await db.runAsync('DELETE FROM daily_stats');

      const rows = await db.getAllAsync<{
        day: string;
        answered: number;
        correct: number;
        activeMs: number;
        lessons: number;
        xp: number;
      }>(
        `SELECT day,
                SUM(total_count) AS answered,
                SUM(correct_count) AS correct,
                SUM(active_ms) AS activeMs,
                SUM(CASE WHEN kind = 'lesson' THEN 1 ELSE 0 END) AS lessons,
                SUM(xp_earned) AS xp
           FROM study_sessions
          GROUP BY day`,
      );

      for (const row of rows) {
        await db.runAsync(
          `INSERT INTO daily_stats
             (day, exercises_answered, exercises_correct, seconds_studied,
              lessons_completed, xp_earned)
           VALUES (?, ?, ?, ?, ?, ?)`,
          [
            row.day,
            row.answered,
            row.correct,
            Math.round(row.activeMs / 1000),
            row.lessons,
            row.xp,
          ],
        );
        days++;
        xp += row.xp;
      }

      await db.runAsync(
        `INSERT INTO key_value (key, value) VALUES (?, ?)
         ON CONFLICT(key) DO UPDATE SET value = excluded.value`,
        [KV_KEYS.xp, JSON.stringify(xp)],
      );
    });

    return { days, xp };
  },

  /**
   * Drop attempt-log rows outside the retention window, then any excess over
   * the row cap. The ledger itself is never pruned — it is the book of record,
   * and it is small (one row per session).
   */
  async pruneAttemptLog(now: number): Promise<number> {
    const db = await getDatabase();
    const cutoff = now - ATTEMPT_LOG_RETENTION_DAYS * 24 * 60 * 60 * 1000;

    const byAge = await db.runAsync('DELETE FROM attempt_log WHERE created_at < ?', [cutoff]);
    const byCount = await db.runAsync(
      `DELETE FROM attempt_log
        WHERE id NOT IN (
          SELECT id FROM attempt_log ORDER BY created_at DESC LIMIT ?
        )`,
      [ATTEMPT_LOG_MAX_ROWS],
    );

    return byAge.changes + byCount.changes;
  },
};

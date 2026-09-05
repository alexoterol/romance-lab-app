/**
 * SQLite schema and migrations.
 *
 * Only user data lives here. Course content is bundled JSON and is never
 * written to the database — rows reference content by id, so shipping new
 * content never requires a data migration. The one rule that keeps that true:
 * never store content *text* in these tables, only ids.
 */

export const DATABASE_NAME = 'romance-lab.db';

/**
 * Ordered migrations. Each entry is applied once, in order, and the database
 * `user_version` pragma records how many have run. Never edit a shipped
 * migration — append a new one.
 */
export const MIGRATIONS: readonly string[] = [
  // 1 — initial schema
  `
  CREATE TABLE IF NOT EXISTS lesson_progress (
    lesson_id         TEXT PRIMARY KEY NOT NULL,
    unit_id           TEXT NOT NULL,
    mastery           TEXT NOT NULL DEFAULT 'not_started',
    attempts          INTEGER NOT NULL DEFAULT 0,
    best_accuracy     REAL NOT NULL DEFAULT 0,
    last_accuracy     REAL NOT NULL DEFAULT 0,
    total_seconds     INTEGER NOT NULL DEFAULT 0,
    last_completed_at INTEGER
  );

  CREATE INDEX IF NOT EXISTS idx_lesson_progress_unit ON lesson_progress (unit_id);

  CREATE TABLE IF NOT EXISTS review_items (
    id               TEXT PRIMARY KEY NOT NULL,
    topic_id         TEXT NOT NULL,
    lesson_id        TEXT NOT NULL,
    unit_id          TEXT NOT NULL,
    language         TEXT NOT NULL,
    ease_factor      REAL NOT NULL DEFAULT 2.5,
    interval_days    REAL NOT NULL DEFAULT 0,
    repetitions      INTEGER NOT NULL DEFAULT 0,
    due_at           INTEGER NOT NULL,
    last_reviewed_at INTEGER,
    lapses           INTEGER NOT NULL DEFAULT 0
  );

  CREATE INDEX IF NOT EXISTS idx_review_items_due ON review_items (due_at);
  CREATE INDEX IF NOT EXISTS idx_review_items_unit ON review_items (unit_id);

  CREATE TABLE IF NOT EXISTS daily_stats (
    day                TEXT PRIMARY KEY NOT NULL,
    exercises_answered INTEGER NOT NULL DEFAULT 0,
    exercises_correct  INTEGER NOT NULL DEFAULT 0,
    seconds_studied    INTEGER NOT NULL DEFAULT 0,
    lessons_completed  INTEGER NOT NULL DEFAULT 0,
    xp_earned          INTEGER NOT NULL DEFAULT 0
  );

  CREATE TABLE IF NOT EXISTS achievements (
    id          TEXT PRIMARY KEY NOT NULL,
    unlocked_at INTEGER NOT NULL
  );

  -- Small singleton values: xp, streak state, settings blob.
  CREATE TABLE IF NOT EXISTS key_value (
    key   TEXT PRIMARY KEY NOT NULL,
    value TEXT NOT NULL
  );

  -- Individual answers, kept so the summary screen and the Progress tab can
  -- show *which* items were missed rather than just a percentage.
  CREATE TABLE IF NOT EXISTS attempt_log (
    id           INTEGER PRIMARY KEY AUTOINCREMENT,
    exercise_id  TEXT NOT NULL,
    exercise_kind TEXT NOT NULL,
    topic_id     TEXT NOT NULL,
    lesson_id    TEXT,
    unit_id      TEXT,
    sentence_ids TEXT NOT NULL,
    correct      INTEGER NOT NULL,
    elapsed_ms   INTEGER NOT NULL,
    given        TEXT NOT NULL,
    expected     TEXT NOT NULL,
    created_at   INTEGER NOT NULL
  );

  CREATE INDEX IF NOT EXISTS idx_attempt_log_created ON attempt_log (created_at);
  CREATE INDEX IF NOT EXISTS idx_attempt_log_topic ON attempt_log (topic_id);
  `,

  // 2 — FSRS: replace the single SM-2 ease factor with the two-variable
  // stability/difficulty memory model.
  //
  // Existing schedules are carried over rather than reset. At the 90% default
  // retention FSRS's interval is very close to its stability, so the current
  // interval is a sound starting estimate for stability; difficulty is mapped
  // from ease factor across its 1.3..2.7 range onto FSRS's 10..1 scale
  // (low ease meant a hard item). Rows that were never reviewed keep NULL and
  // are treated as new.
  `
  ALTER TABLE review_items ADD COLUMN stability REAL;
  ALTER TABLE review_items ADD COLUMN difficulty REAL;

  UPDATE review_items
     SET stability = MAX(interval_days, 0.001),
         difficulty = MAX(1.0, MIN(10.0, 10.0 - ((ease_factor - 1.3) / 1.4) * 9.0))
   WHERE last_reviewed_at IS NOT NULL;
  `,

  // 3 — the study-session ledger.
  //
  // Before this, a finished session fanned out into five tables with no record
  // that the session itself happened: XP was a bare counter, daily stats were
  // blind increments, and nothing could be audited or recomputed. A crash or a
  // double submit between those writes left permanently inconsistent state.
  //
  // Every commit now writes exactly one row here, keyed by a client-generated
  // UUID, inside the same transaction as its side effects. The primary key is
  // the idempotency guard: a replayed commit hits the conflict and the whole
  // transaction becomes a no-op.
  `
  CREATE TABLE IF NOT EXISTS study_sessions (
    id             TEXT PRIMARY KEY NOT NULL,
    kind           TEXT NOT NULL,
    lesson_id      TEXT,
    unit_id        TEXT,
    started_at     INTEGER NOT NULL,
    ended_at       INTEGER NOT NULL,
    active_ms      INTEGER NOT NULL DEFAULT 0,
    total_count    INTEGER NOT NULL DEFAULT 0,
    correct_count  INTEGER NOT NULL DEFAULT 0,
    accuracy       REAL NOT NULL DEFAULT 0,
    xp_earned      INTEGER NOT NULL DEFAULT 0,
    schema_version INTEGER NOT NULL DEFAULT 3,
    day            TEXT NOT NULL
  );

  CREATE INDEX IF NOT EXISTS idx_study_sessions_day ON study_sessions (day);
  CREATE INDEX IF NOT EXISTS idx_study_sessions_ended ON study_sessions (ended_at);

  -- Tie each logged answer back to its session so the ledger can be audited
  -- down to the individual attempt.
  ALTER TABLE attempt_log ADD COLUMN session_id TEXT;

  CREATE INDEX IF NOT EXISTS idx_attempt_log_session ON attempt_log (session_id);
  `,
];

/**
 * Hard caps on stored free text. The learner controls `given`, so it is the
 * one field in the database with untrusted length; without a bound a pasted
 * novel would be written verbatim on every attempt.
 */
export const MAX_STORED_ANSWER_CHARS = 200;

/**
 * Attempt-log retention. The log exists to power the mistakes list and the
 * per-unit accuracy panel, both of which only look at recent history, so rows
 * older than this are pruned to keep local storage bounded.
 */
export const ATTEMPT_LOG_RETENTION_DAYS = 180;
export const ATTEMPT_LOG_MAX_ROWS = 20_000;

/** Keys used in the `key_value` table. */
export const KV_KEYS = {
  xp: 'xp',
  streak: 'streak',
  settings: 'settings',
} as const;

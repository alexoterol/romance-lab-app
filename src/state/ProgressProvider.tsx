/**
 * Progress state.
 *
 * Everything the UI needs about the learner lives here, loaded from SQLite
 * once at startup and kept in memory. Writes go straight to the database and
 * then refresh the in-memory copy, so the database is always the source of
 * truth and a crash mid-session can't leave the UI ahead of the data.
 */

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';

import { getLessonPath, units } from '../content';
import {
  achievementRepo,
  kvRepo,
  lessonProgressRepo,
  resetAllProgress,
  reviewRepo,
  statsRepo,
} from '../db/repositories';
import { levelFromXp } from '../exercises/scoring';
import { commitSession, summarizeSession, type CommitOutcome } from '../progress/commitSession';
import { pruneHistory } from '../progress/reconcile';
import { INITIAL_STREAK, currentStreakValue, isStreakAtRisk } from '../progress/streak';
import { DEFAULT_DESIRED_RETENTION } from '../srs/fsrs';
import { dayKey } from '../srs/time';
import type {
  DailyStat,
  ExerciseAttempt,
  LessonProgress,
  MasteryLevel,
  SessionResult,
  StreakState,
  UserSettings,
} from '../types/progress';

export const DEFAULT_SETTINGS: UserSettings = {
  dailyGoal: 10,
  reminderEnabled: false,
  reminderTime: '19:00',
  comparisonLanguages: ['es', 'pt', 'it', 'fr'],
  soundEnabled: true,
  hapticsEnabled: true,
  onboardingCompletedAt: null,
  startingCefr: null,
  unlockedThroughIndex: 0,
  desiredRetention: DEFAULT_DESIRED_RETENTION,
};

interface ProgressContextValue {
  ready: boolean;
  xp: number;
  level: number;
  levelProgress: number;
  streak: StreakState;
  /** Streak as it should be displayed today (a stale streak reads as 0). */
  displayStreak: number;
  streakAtRisk: boolean;
  settings: UserSettings;
  lessonProgress: Map<string, LessonProgress>;
  achievements: Set<string>;
  dueCount: number;
  dailyStats: DailyStat[];
  todayStat: DailyStat | null;

  masteryOf: (lessonId: string) => MasteryLevel;
  isLessonUnlocked: (lessonId: string) => boolean;
  unitSummary: (unitId: string) => { completed: number; total: number; mastery: MasteryLevel };

  completeSession: (params: {
    sessionId: string;
    kind: SessionResult['kind'];
    lessonId: string | null;
    unitId: string | null;
    attempts: ExerciseAttempt[];
    startedAt: number;
    endedAt: number;
    activeMs: number;
  }) => Promise<{ result: SessionResult; outcome: CommitOutcome }>;
  updateSettings: (patch: Partial<UserSettings>) => Promise<void>;
  refresh: () => Promise<void>;
  resetProgress: () => Promise<void>;
}

const ProgressContext = createContext<ProgressContextValue | null>(null);

export function ProgressProvider({ children }: { children: React.ReactNode }) {
  const [ready, setReady] = useState(false);
  const [xp, setXp] = useState(0);
  const [streak, setStreak] = useState<StreakState>(INITIAL_STREAK);
  const [settings, setSettings] = useState<UserSettings>(DEFAULT_SETTINGS);
  const [lessonProgress, setLessonProgress] = useState<Map<string, LessonProgress>>(new Map());
  const [achievements, setAchievements] = useState<Set<string>>(new Set());
  const [dueCount, setDueCount] = useState(0);
  const [dailyStats, setDailyStats] = useState<DailyStat[]>([]);

  // Guards against a session commit racing a refresh triggered by navigation.
  const committing = useRef(false);

  const refresh = useCallback(async () => {
    const now = Date.now();
    const [storedXp, storedStreak, storedSettings, progressRows, achievementRows, due, stats] =
      await Promise.all([
        kvRepo.getXp(),
        kvRepo.getStreak(INITIAL_STREAK),
        kvRepo.getSettings(DEFAULT_SETTINGS),
        lessonProgressRepo.all(),
        achievementRepo.all(),
        reviewRepo.dueCount(now),
        statsRepo.all(),
      ]);

    setXp(storedXp);
    setStreak(storedStreak);
    // Merge so settings added in a later app version get their defaults.
    setSettings({ ...DEFAULT_SETTINGS, ...storedSettings });
    setLessonProgress(new Map(progressRows.map((row) => [row.lessonId, row])));
    setAchievements(new Set(achievementRows.map((row) => row.id)));
    setDueCount(due);
    setDailyStats(stats);
  }, []);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        await refresh();
      } finally {
        if (!cancelled) setReady(true);
      }

      // Routine maintenance, after the UI is unblocked. Bounds the attempt
      // log; the session ledger itself is never pruned.
      pruneHistory().catch(() => undefined);
    })();
    return () => {
      cancelled = true;
    };
  }, [refresh]);

  const masteryOf = useCallback(
    (lessonId: string): MasteryLevel => lessonProgress.get(lessonId)?.mastery ?? 'not_started',
    [lessonProgress],
  );

  /**
   * A lesson opens once the previous one has been attempted, or if the
   * placement check unlocked everything up to it. Nothing ever re-locks.
   */
  const isLessonUnlocked = useCallback(
    (lessonId: string): boolean => {
      const path = getLessonPath();
      const index = path.findIndex((lesson) => lesson.id === lessonId);
      if (index < 0) return false;
      if (index <= settings.unlockedThroughIndex) return true;
      const previous = path[index - 1];
      if (!previous) return true;
      return (lessonProgress.get(previous.id)?.attempts ?? 0) > 0;
    },
    [lessonProgress, settings.unlockedThroughIndex],
  );

  const unitSummary = useCallback(
    (unitId: string) => {
      const unit = units.find((candidate) => candidate.id === unitId);
      if (!unit) return { completed: 0, total: 0, mastery: 'not_started' as MasteryLevel };

      const lessons = unit.lessons;
      const completed = lessons.filter(
        (lesson) => (lessonProgress.get(lesson.id)?.attempts ?? 0) > 0,
      ).length;

      let mastery: MasteryLevel = 'not_started';
      if (completed > 0) mastery = 'in_progress';
      if (completed === lessons.length && lessons.length > 0) {
        const allMastered = lessons.every((lesson) => masteryOf(lesson.id) === 'mastered');
        const allPracticed = lessons.every(
          (lesson) => masteryOf(lesson.id) === 'mastered' || masteryOf(lesson.id) === 'practiced',
        );
        mastery = allMastered ? 'mastered' : allPracticed ? 'practiced' : 'in_progress';
      }

      return { completed, total: lessons.length, mastery };
    },
    [lessonProgress, masteryOf],
  );

  const completeSession = useCallback<ProgressContextValue['completeSession']>(
    async (params) => {
      const result = summarizeSession(params);

      if (committing.current) {
        // Fast path for a double tap. The real guarantee is the ledger's
        // primary key, which rejects a replay of this session id even across
        // a remount or a crash — this just avoids the round trip.
        return { result: { ...result, duplicate: true }, outcome: emptyOutcome(xp, streak) };
      }
      committing.current = true;

      try {
        const outcome = await commitSession({
          result,
          settings,
          streak,
          currentXp: xp,
          existingProgress: lessonProgress,
          heldAchievements: achievements,
          now: Date.now(),
        });

        await refresh();
        return {
          result: {
            ...result,
            newAchievements: outcome.newAchievements,
            duplicate: !outcome.committed,
          },
          outcome,
        };
      } finally {
        committing.current = false;
      }
    },
    [achievements, lessonProgress, refresh, settings, streak, xp],
  );

  const updateSettings = useCallback(
    async (patch: Partial<UserSettings>) => {
      const next = { ...settings, ...patch };
      setSettings(next);
      await kvRepo.setSettings(next);
    },
    [settings],
  );

  const resetProgress = useCallback(async () => {
    await resetAllProgress();
    await refresh();
  }, [refresh]);

  const today = dayKey(Date.now());
  const todayStat = useMemo(
    () => dailyStats.find((stat) => stat.day === today) ?? null,
    [dailyStats, today],
  );

  const value = useMemo<ProgressContextValue>(() => {
    const { level, progress } = levelFromXp(xp);
    return {
      ready,
      xp,
      level,
      levelProgress: progress,
      streak,
      displayStreak: currentStreakValue(streak, today),
      streakAtRisk: isStreakAtRisk(streak, today),
      settings,
      lessonProgress,
      achievements,
      dueCount,
      dailyStats,
      todayStat,
      masteryOf,
      isLessonUnlocked,
      unitSummary,
      completeSession,
      updateSettings,
      refresh,
      resetProgress,
    };
  }, [
    achievements,
    completeSession,
    dailyStats,
    dueCount,
    isLessonUnlocked,
    lessonProgress,
    masteryOf,
    ready,
    refresh,
    resetProgress,
    settings,
    streak,
    today,
    todayStat,
    unitSummary,
    updateSettings,
    xp,
  ]);

  return <ProgressContext.Provider value={value}>{children}</ProgressContext.Provider>;
}

function emptyOutcome(xp: number, streak: StreakState): CommitOutcome {
  return {
    xp,
    streak,
    streakUpdate: null,
    newAchievements: [],
    lessonProgress: null,
    scheduledCount: 0,
    committed: false,
  };
}

export function useProgress(): ProgressContextValue {
  const context = useContext(ProgressContext);
  if (!context) throw new Error('useProgress must be used inside a <ProgressProvider>');
  return context;
}

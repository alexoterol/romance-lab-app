/**
 * Active-time accounting for a study session.
 *
 * Wall-clock timing was wrong in two directions, and both mattered:
 *
 *   - **Study time was inflated.** A learner who opened a lesson and left the
 *     app in the background for an hour had that hour booked as study time.
 *   - **The review schedule was corrupted.** `elapsedMs` per exercise feeds
 *     `ratingFromAttempt`, so a backgrounded app came back to an answer that
 *     looked agonisingly slow and got downgraded to Hard — pulling the item's
 *     next review forward for no reason the learner could see.
 *
 * So time is counted only while the app is foregrounded, and any single
 * exercise is capped: past the cap the learner was not thinking about the
 * question, whatever the app state said.
 */

import { useCallback, useEffect, useRef } from 'react';
import { AppState, type AppStateStatus } from 'react-native';

/**
 * Longest span credited to one exercise. Two minutes is far beyond a
 * considered answer to a single-sentence prompt, so anything above it is
 * treated as the learner having stepped away.
 */
export const MAX_EXERCISE_MS = 120_000;

/** Clamp one exercise's measured time into a believable range. */
export function clampExerciseMs(rawMs: number): number {
  if (!Number.isFinite(rawMs) || rawMs < 0) return 0;
  return Math.min(rawMs, MAX_EXERCISE_MS);
}

export interface ActiveTimer {
  /** Begin timing a new exercise; discards any partial segment. */
  startExercise: () => void;
  /** Clamped foreground milliseconds spent on the current exercise. */
  readExercise: () => number;
  /**
   * Commit the current exercise's time to the session total and return it.
   * Call once per answered exercise.
   */
  commitExercise: () => number;
  /** Clamped foreground milliseconds across all committed exercises. */
  totalActiveMs: () => number;
}

/**
 * Foreground-only stopwatch.
 *
 * Time accrues in segments. A segment opens when an exercise starts or the app
 * returns to the foreground, and closes when the app leaves it — so background
 * time is never inside a segment and can't be counted.
 */
export function useActiveTimer(): ActiveTimer {
  const segmentStart = useRef<number | null>(null);
  const exerciseAccumulated = useRef(0);
  const sessionTotal = useRef(0);

  useEffect(() => {
    const closeSegment = () => {
      if (segmentStart.current === null) return;
      exerciseAccumulated.current += Date.now() - segmentStart.current;
      segmentStart.current = null;
    };

    const handleChange = (state: AppStateStatus) => {
      if (state === 'active') {
        // Only reopen if an exercise is actually in progress.
        if (segmentStart.current === null) segmentStart.current = Date.now();
      } else {
        closeSegment();
      }
    };

    const subscription = AppState.addEventListener('change', handleChange);
    return () => {
      subscription.remove();
    };
  }, []);

  const startExercise = useCallback(() => {
    exerciseAccumulated.current = 0;
    segmentStart.current = Date.now();
  }, []);

  const readExercise = useCallback(() => {
    const open = segmentStart.current === null ? 0 : Date.now() - segmentStart.current;
    return clampExerciseMs(exerciseAccumulated.current + open);
  }, []);

  const commitExercise = useCallback(() => {
    const elapsed = readExercise();
    sessionTotal.current += elapsed;
    exerciseAccumulated.current = 0;
    segmentStart.current = null;
    return elapsed;
  }, [readExercise]);

  const totalActiveMs = useCallback(() => sessionTotal.current, []);

  return { startExercise, readExercise, commitExercise, totalActiveMs };
}

import { MAX_EXERCISE_MS, clampExerciseMs } from '../activeTime';

describe('clampExerciseMs', () => {
  it('passes normal answering times through untouched', () => {
    expect(clampExerciseMs(0)).toBe(0);
    expect(clampExerciseMs(3_500)).toBe(3_500);
    expect(clampExerciseMs(45_000)).toBe(45_000);
  });

  it('caps a span that means the learner walked away', () => {
    // The bug this exists for: a backgrounded app used to book the whole gap
    // as thinking time, which both inflated study stats and downgraded the
    // FSRS rating to Hard for an answer that was actually fine.
    expect(clampExerciseMs(60 * 60 * 1000)).toBe(MAX_EXERCISE_MS);
    expect(clampExerciseMs(MAX_EXERCISE_MS + 1)).toBe(MAX_EXERCISE_MS);
  });

  it('keeps the value exactly at the cap', () => {
    expect(clampExerciseMs(MAX_EXERCISE_MS)).toBe(MAX_EXERCISE_MS);
  });

  it('treats negative and non-finite input as zero', () => {
    // A backwards clock or a missing segment must not produce negative time,
    // which would silently subtract from the session total.
    expect(clampExerciseMs(-1)).toBe(0);
    expect(clampExerciseMs(-100_000)).toBe(0);
    expect(clampExerciseMs(Number.NaN)).toBe(0);
    // Infinity is garbage, not a very long answer, so it books zero time.
    expect(clampExerciseMs(Number.POSITIVE_INFINITY)).toBe(0);
  });

  it('caps below the slow-answer threshold used for grading', () => {
    // Sanity check on the relationship between the two constants: the cap has
    // to sit above SLOW_ANSWER_MS or every capped answer would grade as Hard.
    expect(MAX_EXERCISE_MS).toBeGreaterThan(12_000);
  });
});

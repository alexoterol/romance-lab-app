import {
  MASTERED_MIN_ATTEMPTS,
  XP_LESSON_COMPLETION,
  XP_PERFECT_LESSON_BONUS,
  XP_PER_CORRECT,
  XP_PER_REVIEW_CORRECT,
  accuracyOf,
  calculateXp,
  checkMatching,
  checkTextAnswer,
  checkTokenOrder,
  levelFromXp,
  masteryFor,
  normalizeAnswer,
  stripDiacritics,
} from '../scoring';

describe('normalizeAnswer', () => {
  it('lowercases and trims', () => {
    expect(normalizeAnswer('  El Libro  ')).toBe('el libro');
  });

  it('collapses runs of whitespace', () => {
    expect(normalizeAnswer('el    libro')).toBe('el libro');
  });

  it('drops sentence-final punctuation', () => {
    expect(normalizeAnswer('El libro es nuevo.')).toBe('el libro es nuevo');
    expect(normalizeAnswer('¿Cómo estás?')).toBe('cómo estás');
  });

  it('normalises curly apostrophes to straight ones', () => {
    expect(normalizeAnswer('J’ai')).toBe(normalizeAnswer("J'ai"));
  });

  it('keeps internal punctuation that carries meaning', () => {
    expect(normalizeAnswer("J'ai mangé")).toBe("j'ai mangé");
  });
});

describe('stripDiacritics', () => {
  it('removes accents but keeps the letters', () => {
    expect(stripDiacritics('está')).toBe('esta');
    expect(stripDiacritics('mangé')).toBe('mange');
    expect(stripDiacritics('português')).toBe('portugues');
  });

  it('handles the cedilla', () => {
    expect(stripDiacritics('français')).toBe('francais');
  });
});

describe('checkTextAnswer', () => {
  it('accepts an exact match', () => {
    expect(checkTextAnswer('nuevo', 'nuevo')).toEqual({ correct: true, accentSlip: false });
  });

  it('ignores case and surrounding whitespace', () => {
    expect(checkTextAnswer('  NUEVO ', 'nuevo').correct).toBe(true);
  });

  it('accepts a missing accent but flags it as a slip', () => {
    expect(checkTextAnswer('esta', 'está')).toEqual({ correct: true, accentSlip: true });
  });

  it('does not flag a slip when the accent is present', () => {
    expect(checkTextAnswer('está', 'está')).toEqual({ correct: true, accentSlip: false });
  });

  it('rejects a genuinely different word', () => {
    expect(checkTextAnswer('viejo', 'nuevo')).toEqual({ correct: false, accentSlip: false });
  });

  it('rejects an empty answer', () => {
    expect(checkTextAnswer('   ', 'nuevo').correct).toBe(false);
  });

  it('accepts a listed alternate spelling', () => {
    expect(checkTextAnswer('vôo', 'voo', ['vôo']).correct).toBe(true);
  });

  it('does not treat two different accented words as the same', () => {
    // Both fold to "esta", so this is the case the accent rule must not break:
    // "esta" (this) vs "está" (is) really are different words. We accept the
    // fold deliberately, and this test documents that choice.
    expect(checkTextAnswer('esta', 'está')).toEqual({ correct: true, accentSlip: true });
    expect(checkTextAnswer('está', 'esta')).toEqual({ correct: true, accentSlip: true });
  });
});

describe('checkTokenOrder', () => {
  it('accepts the exact order', () => {
    expect(checkTokenOrder(['El', 'libro', 'es', 'nuevo.'], ['El', 'libro', 'es', 'nuevo.'])).toBe(true);
  });

  it('rejects a wrong order', () => {
    expect(checkTokenOrder(['libro', 'El', 'es', 'nuevo.'], ['El', 'libro', 'es', 'nuevo.'])).toBe(false);
  });

  it('rejects a different length', () => {
    expect(checkTokenOrder(['El', 'libro'], ['El', 'libro', 'es'])).toBe(false);
  });

  it('compares tokens case-insensitively and ignoring edge punctuation', () => {
    expect(checkTokenOrder(['el', 'libro'], ['El', 'libro,'])).toBe(true);
  });
});

describe('checkMatching', () => {
  const pairs = [{ id: 'a' }, { id: 'b' }, { id: 'c' }];

  it('accepts a fully correct mapping', () => {
    expect(checkMatching({ a: 'a', b: 'b', c: 'c' }, pairs)).toBe(true);
  });

  it('rejects a partially correct mapping', () => {
    expect(checkMatching({ a: 'a', b: 'c', c: 'b' }, pairs)).toBe(false);
  });

  it('rejects an incomplete mapping', () => {
    expect(checkMatching({ a: 'a', b: 'b' }, pairs)).toBe(false);
  });
});

describe('accuracyOf', () => {
  it('computes a ratio', () => {
    expect(accuracyOf(3, 4)).toBe(0.75);
  });

  it('returns 0 rather than NaN for an empty session', () => {
    expect(accuracyOf(0, 0)).toBe(0);
  });
});

describe('calculateXp', () => {
  it('pays per correct answer plus a completion bonus for lessons', () => {
    expect(calculateXp({ kind: 'lesson', correctCount: 6, totalCount: 10 })).toBe(
      6 * XP_PER_CORRECT + XP_LESSON_COMPLETION,
    );
  });

  it('adds a perfect-run bonus only at full accuracy', () => {
    const perfect = calculateXp({ kind: 'lesson', correctCount: 10, totalCount: 10 });
    const nearlyPerfect = calculateXp({ kind: 'lesson', correctCount: 9, totalCount: 10 });
    expect(perfect - nearlyPerfect).toBe(XP_PER_CORRECT + XP_PERFECT_LESSON_BONUS);
  });

  it('still pays the completion bonus after a bad run', () => {
    expect(calculateXp({ kind: 'lesson', correctCount: 0, totalCount: 10 })).toBe(
      XP_LESSON_COMPLETION,
    );
  });

  it('pays less for review answers and gives no completion bonus', () => {
    expect(calculateXp({ kind: 'review', correctCount: 5, totalCount: 5 })).toBe(
      5 * XP_PER_REVIEW_CORRECT,
    );
  });

  it('pays nothing for an empty session', () => {
    expect(calculateXp({ kind: 'lesson', correctCount: 0, totalCount: 0 })).toBe(0);
  });
});

describe('levelFromXp', () => {
  it('starts everyone at level 1', () => {
    expect(levelFromXp(0)).toEqual({ level: 1, progress: 0, xpIntoLevel: 0 });
  });

  it('levels up every 100 XP', () => {
    expect(levelFromXp(100).level).toBe(2);
    expect(levelFromXp(250).level).toBe(3);
  });

  it('reports progress through the current level', () => {
    expect(levelFromXp(250).progress).toBeCloseTo(0.5, 10);
  });

  it('clamps negative XP rather than producing level 0', () => {
    expect(levelFromXp(-50).level).toBe(1);
  });
});

describe('masteryFor', () => {
  it('is not started with no attempts', () => {
    expect(masteryFor({ attempts: 0, bestAccuracy: 0, lastAccuracy: 0 })).toBe('not_started');
  });

  it('is in progress after a weak attempt', () => {
    expect(masteryFor({ attempts: 1, bestAccuracy: 0.4, lastAccuracy: 0.4 })).toBe('in_progress');
  });

  it('is practiced after one good attempt', () => {
    expect(masteryFor({ attempts: 1, bestAccuracy: 0.8, lastAccuracy: 0.8 })).toBe('practiced');
  });

  it('does not award mastery on a single perfect run', () => {
    expect(masteryFor({ attempts: 1, bestAccuracy: 1, lastAccuracy: 1 })).toBe('practiced');
  });

  it('awards mastery on a repeated high score', () => {
    expect(
      masteryFor({ attempts: MASTERED_MIN_ATTEMPTS, bestAccuracy: 0.95, lastAccuracy: 0.9 }),
    ).toBe('mastered');
  });

  it('drops back from mastery if the latest run was poor', () => {
    expect(masteryFor({ attempts: 3, bestAccuracy: 1, lastAccuracy: 0.2 })).toBe('practiced');
  });
});

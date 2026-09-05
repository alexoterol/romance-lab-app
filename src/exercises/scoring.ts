/**
 * Answer checking, accuracy and XP.
 *
 * The accent rule is the pedagogically load-bearing decision here: typing
 * "esta" for "está" is treated as *correct with a note*, not as wrong. Mobile
 * keyboards make accents genuinely hard, and the course is about grammar
 * patterns rather than orthography — but the learner still gets told, and the
 * slip lowers the SM-2 grade so the item comes back sooner.
 */

import type { SessionResult } from '../types/progress';

/**
 * Longest answer the input will accept. Answers are a single word or a short
 * phrase; the cap keeps unbounded pasted text out of the attempt log.
 */
export const MAX_ANSWER_INPUT_CHARS = 120;

/** Punctuation stripped before comparison. Includes Spanish openers. */
const TRAILING_PUNCTUATION = /[.,;:!?¡¿"»«]+$/g;
const LEADING_PUNCTUATION = /^[¡¿"«»]+/g;

/** Curly quotes and dashes normalised so keyboard variants match. */
function normalizeGlyphs(value: string): string {
  return value
    .replace(/[‘’‛ʼ]/g, "'")
    .replace(/[“”]/g, '"')
    .replace(/[–—]/g, '-');
}

/** Lowercase, collapse whitespace, drop edge punctuation. */
export function normalizeAnswer(value: string): string {
  return normalizeGlyphs(value)
    .trim()
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .replace(LEADING_PUNCTUATION, '')
    .replace(TRAILING_PUNCTUATION, '')
    .trim();
}

/** Remove combining marks: "está" -> "esta", "ç" -> "c". */
export function stripDiacritics(value: string): string {
  return value.normalize('NFD').replace(/[̀-ͯ]/g, '');
}

export interface TextAnswerResult {
  correct: boolean;
  /** True when the answer matched only after stripping accents. */
  accentSlip: boolean;
}

/**
 * Check a typed answer against the expected string plus any alternates.
 * `acceptedAnswers` is for genuine variants (contractions, regional forms) —
 * accent variants are handled automatically and must not be listed there.
 */
export function checkTextAnswer(
  given: string,
  expected: string,
  acceptedAnswers: string[] = [],
): TextAnswerResult {
  const normalizedGiven = normalizeAnswer(given);
  if (!normalizedGiven) return { correct: false, accentSlip: false };

  const candidates = [expected, ...acceptedAnswers].map(normalizeAnswer);

  if (candidates.includes(normalizedGiven)) {
    return { correct: true, accentSlip: false };
  }

  const foldedGiven = stripDiacritics(normalizedGiven);
  const foldedMatch = candidates.some((candidate) => stripDiacritics(candidate) === foldedGiven);

  return foldedMatch ? { correct: true, accentSlip: true } : { correct: false, accentSlip: false };
}

/** Ordered token comparison for the word-bank / reorder exercise. */
export function checkTokenOrder(given: string[], expected: string[]): boolean {
  if (given.length !== expected.length) return false;
  return given.every((token, index) => normalizeAnswer(token) === normalizeAnswer(expected[index] ?? ''));
}

/** Matching is all-or-nothing: every pair must be correctly connected. */
export function checkMatching(
  given: Record<string, string>,
  pairs: { id: string }[],
): boolean {
  if (Object.keys(given).length !== pairs.length) return false;
  return pairs.every((pair) => given[pair.id] === pair.id);
}

// --- Scoring -------------------------------------------------------------

/** Base XP for a correct answer. */
export const XP_PER_CORRECT = 10;
/** Bonus for finishing a lesson with no mistakes. */
export const XP_PERFECT_LESSON_BONUS = 25;
/** Bonus for completing a lesson at all, so a hard lesson still pays. */
export const XP_LESSON_COMPLETION = 15;
/** Review answers are worth slightly less than new material. */
export const XP_PER_REVIEW_CORRECT = 6;

export function accuracyOf(correctCount: number, totalCount: number): number {
  if (totalCount <= 0) return 0;
  return correctCount / totalCount;
}

export interface XpInput {
  kind: SessionResult['kind'];
  correctCount: number;
  totalCount: number;
}

export function calculateXp({ kind, correctCount, totalCount }: XpInput): number {
  if (totalCount <= 0) return 0;

  if (kind === 'review') return correctCount * XP_PER_REVIEW_CORRECT;

  const base = correctCount * XP_PER_CORRECT + XP_LESSON_COMPLETION;
  const perfect = correctCount === totalCount;
  return perfect ? base + XP_PERFECT_LESSON_BONUS : base;
}

/** XP required to reach a given level. Levels are 100 XP apart. */
export const XP_PER_LEVEL = 100;

export function levelFromXp(xp: number): { level: number; progress: number; xpIntoLevel: number } {
  const safeXp = Math.max(0, Math.floor(xp));
  const level = Math.floor(safeXp / XP_PER_LEVEL) + 1;
  const xpIntoLevel = safeXp % XP_PER_LEVEL;
  return { level, progress: xpIntoLevel / XP_PER_LEVEL, xpIntoLevel };
}

// --- Mastery -------------------------------------------------------------

/** Accuracy at or above this, on a completed lesson, counts as practiced. */
export const PRACTICED_ACCURACY = 0.6;
/** Mastery needs both high accuracy and a second pass — one lucky run isn't mastery. */
export const MASTERED_ACCURACY = 0.9;
export const MASTERED_MIN_ATTEMPTS = 2;

export function masteryFor(params: {
  attempts: number;
  bestAccuracy: number;
  lastAccuracy: number;
}): 'not_started' | 'in_progress' | 'practiced' | 'mastered' {
  const { attempts, bestAccuracy, lastAccuracy } = params;

  if (attempts <= 0) return 'not_started';

  if (
    attempts >= MASTERED_MIN_ATTEMPTS &&
    bestAccuracy >= MASTERED_ACCURACY &&
    lastAccuracy >= PRACTICED_ACCURACY
  ) {
    return 'mastered';
  }

  if (bestAccuracy >= PRACTICED_ACCURACY) return 'practiced';

  return 'in_progress';
}

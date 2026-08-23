/**
 * Exercise types. The renderer switches on `kind` and nothing else — adding
 * a sixth exercise type means adding a variant here plus one component, with
 * no changes to the session engine.
 */

import type { LanguageCode } from './content';

export type ExerciseKind =
  | 'multiple_choice'
  | 'fill_blank'
  | 'matching'
  | 'listening'
  | 'reorder';

interface ExerciseBase {
  id: string;
  kind: ExerciseKind;
  topicId: string;
  lessonId: string;
  unitId: string;
  /** Which reviewable sentences this exercise exercises (drives SM-2). */
  sentenceIds: string[];
  /** Short imperative shown above the prompt, e.g. "Which language is this?" */
  instruction: string;
  /** Optional teaching note revealed with the feedback, not before. */
  teachingNote?: string;
}

export interface Choice {
  id: string;
  label: string;
  /** Optional second line, e.g. a gloss under a sentence. */
  sublabel?: string;
}

export interface MultipleChoiceExercise extends ExerciseBase {
  kind: 'multiple_choice';
  prompt: string;
  promptSublabel?: string;
  choices: Choice[];
  answerId: string;
}

export interface FillBlankExercise extends ExerciseBase {
  kind: 'fill_blank';
  /** Sentence text with the answer replaced by `___`. */
  prompt: string;
  /** English gloss shown as the clue. */
  promptSublabel?: string;
  answer: string;
  /** Other spellings counted as correct (never accent-only variants). */
  acceptedAnswers: string[];
  language: LanguageCode;
}

export interface MatchingPair {
  id: string;
  left: string;
  right: string;
}

export interface MatchingExercise extends ExerciseBase {
  kind: 'matching';
  prompt: string;
  pairs: MatchingPair[];
  leftLabel: string;
  rightLabel: string;
}

export interface ListeningExercise extends ExerciseBase {
  kind: 'listening';
  /** Spoken aloud via expo-speech; there is no bundled audio. */
  speech: { text: string; locale: string };
  choices: Choice[];
  answerId: string;
  /** Revealed only after answering, so it can't be read instead of heard. */
  transcript: string;
}

export interface ReorderExercise extends ExerciseBase {
  kind: 'reorder';
  prompt: string;
  /** Shuffled word bank. */
  tokens: string[];
  /** Correct token order. */
  answer: string[];
  language: LanguageCode;
}

export type Exercise =
  | MultipleChoiceExercise
  | FillBlankExercise
  | MatchingExercise
  | ListeningExercise
  | ReorderExercise;

/** What a renderer hands back when the learner submits. */
export interface ExerciseResponse {
  /** Human-readable version of the answer, for the mistakes list. */
  given: string;
  correct: boolean;
  /** Right words, wrong accents — correct, but worth a gentle note. */
  accentSlip?: boolean;
}

/** Feedback phase for the shared answer bar. */
export type FeedbackState =
  | { phase: 'answering' }
  | { phase: 'revealed'; correct: boolean; expected: string; note?: string };

/**
 * Grading. Every exercise type reduces to a `Draft` plus a pure grading
 * function, so the renderer holds no correctness logic and grading can be
 * tested without mounting anything.
 */

import type { Exercise, ExerciseResponse } from '../types/exercise';
import { checkMatching, checkTextAnswer, checkTokenOrder } from './scoring';

export type Draft =
  | { kind: 'choice'; choiceId: string | null }
  | { kind: 'text'; text: string }
  | { kind: 'tokens'; tokens: string[] }
  | { kind: 'pairs'; assignments: Record<string, string> };

/** The empty draft an exercise starts with. */
export function emptyDraftFor(exercise: Exercise): Draft {
  switch (exercise.kind) {
    case 'multiple_choice':
    case 'listening':
      return { kind: 'choice', choiceId: null };
    case 'fill_blank':
      return { kind: 'text', text: '' };
    case 'reorder':
      return { kind: 'tokens', tokens: [] };
    case 'matching':
      return { kind: 'pairs', assignments: {} };
  }
}

/** Whether the learner has supplied enough to press Check. */
export function isDraftReady(exercise: Exercise, draft: Draft): boolean {
  switch (exercise.kind) {
    case 'multiple_choice':
    case 'listening':
      return draft.kind === 'choice' && draft.choiceId !== null;
    case 'fill_blank':
      return draft.kind === 'text' && draft.text.trim().length > 0;
    case 'reorder':
      return draft.kind === 'tokens' && draft.tokens.length === exercise.answer.length;
    case 'matching':
      return draft.kind === 'pairs' && Object.keys(draft.assignments).length === exercise.pairs.length;
  }
}

/** The correct answer, rendered for the feedback bar. */
export function expectedAnswerText(exercise: Exercise): string {
  switch (exercise.kind) {
    case 'multiple_choice':
    case 'listening': {
      const answer = exercise.choices.find((choice) => choice.id === exercise.answerId);
      return answer?.label ?? '';
    }
    case 'fill_blank':
      return exercise.answer;
    case 'reorder':
      return exercise.answer.join(' ');
    case 'matching':
      return exercise.pairs.map((pair) => `${pair.left} → ${pair.right}`).join('\n');
  }
}

/** Grade a draft. Never throws: a malformed draft simply grades as incorrect. */
export function gradeExercise(exercise: Exercise, draft: Draft): ExerciseResponse {
  switch (exercise.kind) {
    case 'multiple_choice':
    case 'listening': {
      if (draft.kind !== 'choice' || !draft.choiceId) {
        return { given: '', correct: false };
      }
      const chosen = exercise.choices.find((choice) => choice.id === draft.choiceId);
      return {
        given: chosen?.label ?? draft.choiceId,
        correct: draft.choiceId === exercise.answerId,
      };
    }

    case 'fill_blank': {
      if (draft.kind !== 'text') return { given: '', correct: false };
      const { correct, accentSlip } = checkTextAnswer(
        draft.text,
        exercise.answer,
        exercise.acceptedAnswers,
      );
      return { given: draft.text.trim(), correct, accentSlip };
    }

    case 'reorder': {
      if (draft.kind !== 'tokens') return { given: '', correct: false };
      return {
        given: draft.tokens.join(' '),
        correct: checkTokenOrder(draft.tokens, exercise.answer),
      };
    }

    case 'matching': {
      if (draft.kind !== 'pairs') return { given: '', correct: false };
      const correct = checkMatching(draft.assignments, exercise.pairs);
      const given = Object.entries(draft.assignments)
        .map(([leftId, rightId]) => {
          const left = exercise.pairs.find((pair) => pair.id === leftId);
          const right = exercise.pairs.find((pair) => pair.id === rightId);
          return `${left?.left ?? leftId} → ${right?.right ?? rightId}`;
        })
        .join('\n');
      return { given, correct };
    }
  }
}

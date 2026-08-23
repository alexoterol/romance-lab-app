/**
 * The generic exercise renderer.
 *
 * This component is the whole point of the engine: the session screen knows
 * nothing about exercise types, and adding a sixth type means adding a case
 * here plus a card component. Correctness lives in `exercises/grade.ts`, not
 * in any of these components.
 */

import React from 'react';

import type { Draft } from '../../exercises/grade';
import type { Exercise } from '../../types/exercise';
import { FillBlankCard } from './FillBlankCard';
import { ListeningCard } from './ListeningCard';
import { MatchingCard } from './MatchingCard';
import { MultipleChoiceCard } from './MultipleChoiceCard';
import { ReorderCard } from './ReorderCard';

export interface ExerciseRendererProps {
  exercise: Exercise;
  draft: Draft;
  onDraftChange: (draft: Draft) => void;
  /** True once the answer has been checked. */
  revealed: boolean;
  /** Null until revealed. */
  correct: boolean | null;
  audioEnabled?: boolean;
}

export function ExerciseRenderer({
  exercise,
  draft,
  onDraftChange,
  revealed,
  correct,
  audioEnabled = true,
}: ExerciseRendererProps) {
  switch (exercise.kind) {
    case 'multiple_choice':
      return (
        <MultipleChoiceCard
          exercise={exercise}
          draft={draft}
          onDraftChange={onDraftChange}
          revealed={revealed}
        />
      );

    case 'fill_blank':
      return (
        <FillBlankCard
          exercise={exercise}
          draft={draft}
          onDraftChange={onDraftChange}
          revealed={revealed}
          correct={correct}
        />
      );

    case 'listening':
      return (
        <ListeningCard
          exercise={exercise}
          draft={draft}
          onDraftChange={onDraftChange}
          revealed={revealed}
          audioEnabled={audioEnabled}
        />
      );

    case 'reorder':
      return (
        <ReorderCard
          exercise={exercise}
          draft={draft}
          onDraftChange={onDraftChange}
          revealed={revealed}
          correct={correct}
        />
      );

    case 'matching':
      return (
        <MatchingCard
          exercise={exercise}
          draft={draft}
          onDraftChange={onDraftChange}
          revealed={revealed}
        />
      );

    default: {
      // Exhaustiveness guard: a new ExerciseKind without a case here is a
      // compile error rather than a blank screen at runtime.
      const _never: never = exercise;
      return null;
    }
  }
}

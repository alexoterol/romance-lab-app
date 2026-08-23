import React from 'react';
import { View } from 'react-native';

import type { MultipleChoiceExercise } from '../../types/exercise';
import type { Draft } from '../../exercises/grade';
import { ChoiceList } from './ChoiceList';
import { ExerciseInstruction, PromptSentence } from './ExercisePrompt';

export interface MultipleChoiceCardProps {
  exercise: MultipleChoiceExercise;
  draft: Draft;
  onDraftChange: (draft: Draft) => void;
  revealed: boolean;
}

export function MultipleChoiceCard({
  exercise,
  draft,
  onDraftChange,
  revealed,
}: MultipleChoiceCardProps) {
  const selectedId = draft.kind === 'choice' ? draft.choiceId : null;

  return (
    <View testID="exercise-multiple_choice">
      <ExerciseInstruction>{exercise.instruction}</ExerciseInstruction>
      <PromptSentence
        text={exercise.prompt}
        // The gloss is hidden until the answer is in on translation questions,
        // where showing the meaning would give the answer away.
        sublabel={revealed ? exercise.promptSublabel : undefined}
      />
      <ChoiceList
        choices={exercise.choices}
        selectedId={selectedId}
        answerId={exercise.answerId}
        revealed={revealed}
        onSelect={(choiceId) => onDraftChange({ kind: 'choice', choiceId })}
      />
    </View>
  );
}

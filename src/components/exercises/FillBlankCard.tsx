import React from 'react';
import { TextInput, View } from 'react-native';

import type { Draft } from '../../exercises/grade';
import { useTheme } from '../../theme/ThemeProvider';
import type { FillBlankExercise } from '../../types/exercise';
import { MAX_ANSWER_INPUT_CHARS } from '../../exercises/scoring';
import { Text } from '../ui/Text';
import { ExerciseInstruction, PromptSentence } from './ExercisePrompt';

export interface FillBlankCardProps {
  exercise: FillBlankExercise;
  draft: Draft;
  onDraftChange: (draft: Draft) => void;
  revealed: boolean;
  correct: boolean | null;
}

export function FillBlankCard({
  exercise,
  draft,
  onDraftChange,
  revealed,
  correct,
}: FillBlankCardProps) {
  const theme = useTheme();
  const text = draft.kind === 'text' ? draft.text : '';

  const borderColor = !revealed
    ? text.length > 0
      ? theme.colors.primary
      : // An empty input must still be findable: the decorative hairline is
        // only ~1.2:1 on white, so controls use the stronger border token.
        theme.colors.borderStrong
    : correct
      ? theme.colors.success
      : theme.colors.error;

  return (
    <View testID="exercise-fill_blank">
      <ExerciseInstruction>{exercise.instruction}</ExerciseInstruction>
      <PromptSentence text={exercise.prompt} sublabel={exercise.promptSublabel} />

      <TextInput
        testID="fill-blank-input"
        accessibilityLabel="Your answer"
        value={text}
        editable={!revealed}
        onChangeText={(next) => onDraftChange({ kind: 'text', text: next })}
        placeholder="Type the missing word"
        placeholderTextColor={theme.colors.textTertiary}
        autoCapitalize="none"
        autoCorrect={false}
        // The answer is one word; the bound also keeps a pasted wall of text
        // out of the attempt log, which stores what the learner typed.
        maxLength={MAX_ANSWER_INPUT_CHARS}
        // Autocomplete would hand the learner the answer.
        autoComplete="off"
        spellCheck={false}
        style={[
          theme.typography.body,
          {
            color: theme.colors.textPrimary,
            backgroundColor: theme.colors.surface,
            borderWidth: 1.5,
            borderColor,
            borderRadius: theme.radius.md,
            paddingHorizontal: theme.spacing.lg,
            paddingVertical: theme.spacing.lg,
            minHeight: 56,
          },
        ]}
      />

      {revealed && !correct ? (
        <Text variant="small" color="secondary" style={{ marginTop: theme.spacing.md }}>
          Answer: <Text variant="smallStrong" color="success">{exercise.answer}</Text>
        </Text>
      ) : null}
    </View>
  );
}

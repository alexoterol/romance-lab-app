/**
 * Word-bank assembly. Tapping a word moves it between the bank and the
 * answer line — a tap interaction rather than drag-and-drop, which is far
 * more reliable on small screens and needs no gesture handler.
 */

import React, { useMemo } from 'react';
import { Pressable, View } from 'react-native';

import type { Draft } from '../../exercises/grade';
import { useTheme } from '../../theme/ThemeProvider';
import type { ReorderExercise } from '../../types/exercise';
import { Text } from '../ui/Text';
import { ExerciseInstruction, PromptSentence } from './ExercisePrompt';

export interface ReorderCardProps {
  exercise: ReorderExercise;
  draft: Draft;
  onDraftChange: (draft: Draft) => void;
  revealed: boolean;
  correct: boolean | null;
}

export function ReorderCard({
  exercise,
  draft,
  onDraftChange,
  revealed,
  correct,
}: ReorderCardProps) {
  const theme = useTheme();
  const selected = draft.kind === 'tokens' ? draft.tokens : [];

  /**
   * The bank is the multiset of tokens minus what's already used, so a
   * sentence containing the same word twice still works.
   */
  const bank = useMemo(() => {
    const remaining = [...exercise.tokens];
    for (const token of selected) {
      const index = remaining.indexOf(token);
      if (index >= 0) remaining.splice(index, 1);
    }
    return remaining;
  }, [exercise.tokens, selected]);

  const addToken = (token: string) => {
    if (revealed) return;
    onDraftChange({ kind: 'tokens', tokens: [...selected, token] });
  };

  const removeTokenAt = (index: number) => {
    if (revealed) return;
    onDraftChange({ kind: 'tokens', tokens: selected.filter((_, i) => i !== index) });
  };

  const answerBorder = !revealed
    ? theme.colors.border
    : correct
      ? theme.colors.success
      : theme.colors.error;

  return (
    <View testID="exercise-reorder">
      <ExerciseInstruction>{exercise.instruction}</ExerciseInstruction>
      <PromptSentence text={exercise.prompt} />

      {/* Answer line */}
      <View
        testID="reorder-answer"
        style={{
          minHeight: 88,
          borderWidth: 1.5,
          borderColor: answerBorder,
          borderRadius: theme.radius.md,
          backgroundColor: theme.colors.surface,
          padding: theme.spacing.md,
          flexDirection: 'row',
          flexWrap: 'wrap',
          alignContent: 'flex-start',
          gap: theme.spacing.sm,
          marginBottom: theme.spacing.xl,
        }}
      >
        {selected.length === 0 ? (
          <Text variant="small" color="tertiary" style={{ padding: theme.spacing.sm }}>
            Tap the words below in order
          </Text>
        ) : (
          selected.map((token, index) => (
            <TokenChip
              key={`${token}-${index}`}
              label={token}
              onPress={() => removeTokenAt(index)}
              testID={`reorder-selected-${index}`}
              tone="filled"
              disabled={revealed}
            />
          ))
        )}
      </View>

      {/* Word bank */}
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: theme.spacing.sm }}>
        {bank.map((token, index) => (
          <TokenChip
            key={`${token}-${index}`}
            label={token}
            onPress={() => addToken(token)}
            testID={`reorder-bank-${token}`}
            tone="outline"
            disabled={revealed}
          />
        ))}
      </View>

      {revealed && !correct ? (
        <Text variant="small" color="secondary" style={{ marginTop: theme.spacing.xl }}>
          Answer:{' '}
          <Text variant="smallStrong" color="success">
            {exercise.answer.join(' ')}
          </Text>
        </Text>
      ) : null}
    </View>
  );
}

function TokenChip({
  label,
  onPress,
  tone,
  disabled,
  testID,
}: {
  label: string;
  onPress: () => void;
  tone: 'filled' | 'outline';
  disabled: boolean;
  testID: string;
}) {
  const theme = useTheme();
  const filled = tone === 'filled';

  return (
    <Pressable
      testID={testID}
      accessibilityRole="button"
      accessibilityLabel={label}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => ({
        backgroundColor: filled ? theme.colors.primarySoft : theme.colors.surface,
        borderWidth: 1,
        borderColor: filled ? theme.colors.primary : theme.colors.border,
        borderRadius: theme.radius.sm,
        paddingHorizontal: theme.spacing.lg,
        paddingVertical: theme.spacing.md,
        opacity: pressed ? 0.75 : disabled ? 0.6 : 1,
      })}
    >
      <Text variant="body" color={filled ? 'brand' : 'primary'}>
        {label}
      </Text>
    </Pressable>
  );
}
